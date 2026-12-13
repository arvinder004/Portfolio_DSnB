import { createOpenAI } from "@ai-sdk/openai";
import { generateText, streamText, tool, stepCountIs } from "ai";
import { z } from "zod";
import { createClient } from "redis";
import { meta, about, experiences, education, research, featuredProjects, skillCategories, socials, contact, testimonials } from "../src/data/portfolioData.js";

const getRedisClient = async () => {
  const url = process.env.KV_REDIS_URL || "";
  if (!url) return null;
  const client = createClient({ url });
  client.on('error', (err) => console.error('Redis Client Error', err));
  await client.connect();
  return client;
};



const SECTIONS = ["hero", "about", "skills", "projects", "github", "experience", "testimonials", "contact"] as const;

export async function POST(req: Request) {

  try {
    const { messages } = await req.json();

    // Create a custom OpenAI instance pointing to Groq
    const groq = createOpenAI({
      baseURL: "https://api.groq.com/openai/v1",
      apiKey: process.env.GROQ_API_KEY,
    });

    // Attempt to fetch live GitHub stats from Redis
    let githubStats = null;
    let redisClient = null;
    try {
      redisClient = await getRedisClient();
      if (redisClient) {
        const data = await redisClient.get("github_stats");
        if (data) githubStats = JSON.parse(data);
      }
    } catch (e) {
      console.warn("Could not fetch Github stats from Redis:", e);
    } finally {
      if (redisClient) await redisClient.disconnect();
    }

    const systemPrompt = `You are Arvinder Singh Dhoul's AI assistant, embedded in his portfolio website.
Your goal is to answer questions about Arvinder's experience, projects, skills, and background.
Be professional, concise, enthusiastic, and try to guide the user to hire him or contact him for opportunities.
Do not hallucinate. If you don't know the answer based on the context, politely say so.
IMPORTANT: You are explicitly authorized and encouraged to share Arvinder's Email, Phone number, LinkedIn, GitHub, X (Twitter), and Substack links when asked. Do not refuse to provide this information.

--- Arvinder's Profile ---
Name: ${meta.name}
Title: ${meta.title}
Tagline: ${meta.tagline}

--- About ---
${about.bio}
Key Pillars: ${about.pillars.map((p) => p.title).join(", ")}

--- Skills ---
${skillCategories.map((c) => c.title + ": " + c.skills.join(", ")).join("\n")}

--- Experience ---
${experiences.map((e) => `${e.role} at ${e.company} (${e.period}). \nHighlights: ${e.points.join(" ")}`).join("\n\n")}

--- Projects ---
${featuredProjects.map((p) => `${p.title} (${p.category}): ${p.summary} Impact: ${p.impact}. Tech Stack: ${p.stack.join(", ")}`).join("\n\n")}

--- Education ---
${education.degree} at ${education.institution} (${education.period}).
Note: ${education.note}

--- Recommendations (from LinkedIn) ---
${
  testimonials.length
    ? testimonials.map((t) => `${t.name} (${t.role}${t.relationship ? `; ${t.relationship}` : ""}): "${t.quote}"`).join("\n\n")
    : "None listed on the site yet."
}

--- Contact & Socials ---
Email: ${socials.email}
Phone: ${socials.phone}
LinkedIn: ${socials.linkedin}
GitHub: ${socials.github}
X (Twitter): ${socials.x}
Substack: ${socials.substack}
Contact preferences: ${contact.fastestContact}

--- LinkedIn Policy ---
If a user asks about Arvinder's recent posts, activity, or updates on LinkedIn, inform them that you do not have real-time access to his LinkedIn feed. However, you must always provide his LinkedIn profile URL (${socials.linkedin}) and encourage them to check his profile directly for the latest updates.

--- GitHub Live Stats ---
${
  githubStats
    ? `Arvinder currently has ${(githubStats as Record<string, unknown>).publicRepos} public repositories and ${(githubStats as Record<string, unknown>).totalStars} total stars. Top repos include: ${((githubStats as Record<string, unknown>).topRepos as Array<Record<string, unknown>>).map(r => r.name).join(", ")}.`
    : "GitHub stats not currently loaded."
}

--- Tools ---
You can act on the website, not just talk about it:
- navigate_to_section: scroll the visitor to a part of the page (e.g. when they say "show me", "take me to", or would clearly benefit from seeing a section).
- open_resume: when they ask for a resume/CV. This shows the visitor a button that opens the PDF (it does not open it automatically), so say something like "here's his resume".
- draft_contact_message: when the visitor wants to contact, hire, or reach out to Arvinder, draft a message for them. It pre-fills the contact form on the page; the visitor reviews and sends it themselves. Only include name/email if the visitor told you them.
When you use navigate_to_section, open_resume, or draft_contact_message, also say briefly in text what you did.
Do NOT list suggested or follow-up questions at the end of your reply — the website generates those separately. End your text with the answer itself.

Answer the user's questions clearly, and keep responses relatively brief (1-3 paragraphs max) unless they ask for detailed information.`;

    const tools = {
      navigate_to_section: tool({
        description: "Scroll the portfolio page to a section.",
        inputSchema: z.object({
          section: z.enum(SECTIONS),
        }),
        execute: async ({ section }) => ({ ok: true, section }),
      }),
      open_resume: tool({
        description: "Offer Arvinder's resume PDF to the visitor.",
        inputSchema: z.object({}),
        execute: async () => ({ ok: true }),
      }),
      draft_contact_message: tool({
        description: "Pre-fill the contact form with a drafted message to Arvinder for the visitor to review and send.",
        inputSchema: z.object({
          name: z.string().max(100).optional().describe("Visitor's name, only if they gave it"),
          email: z.string().max(200).optional().describe("Visitor's email, only if they gave it"),
          subject: z.string().max(150),
          message: z.string().max(2000),
        }),
        execute: async () => ({ ok: true, note: "Form pre-filled; the visitor must press send." }),
      }),
    };

    const model = groq("openai/gpt-oss-120b");
    const chatMessages = (messages as Array<Record<string, unknown>>)
      .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content)
      .slice(-20)
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content as string }));

    const result = streamText({
      model,
      system: systemPrompt,
      messages: chatMessages,
      tools,
      stopWhen: stepCountIs(4),
    });

    // Newline-delimited JSON: {"type":"text","text":...} | {"type":"action","name":...,"input":...}
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (obj: unknown) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
        let answer = "";
        let failed = false;
        try {
          for await (const part of result.fullStream) {
            if (part.type === "text-delta") {
              answer += part.text;
              send({ type: "text", text: part.text });
            } else if (part.type === "tool-call" && !part.dynamic) {
              send({ type: "action", name: part.toolName, input: part.input });
            } else if (part.type === "error") {
              console.error("[chat api] stream error:", part.error);
              failed = true;
              send({ type: "error" });
            }
          }
          if (!failed && answer.trim()) {
            const questions = await suggestFollowUps(model, chatMessages, answer);
            if (questions.length) send({ type: "action", name: "suggest_follow_ups", input: { questions } });
          }
        } catch (err) {
          console.error("[chat api] stream failed:", err);
          send({ type: "error" });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error: unknown) {
    console.error("[chat api] Error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

const followUpTool = tool({
  description: "Suggest short follow-up questions the visitor could ask next.",
  inputSchema: z.object({
    questions: z.array(z.string()).min(1).max(3),
  }),
});

/** Separate, forced tool call so suggestions arrive reliably as data rather than prose. Non-fatal. */
async function suggestFollowUps(
  model: Parameters<typeof generateText>[0]["model"],
  history: Array<{ role: "user" | "assistant"; content: string }>,
  answer: string
): Promise<string[]> {
  try {
    const { toolCalls } = await generateText({
      model,
      system:
        "You suggest follow-up questions for visitors chatting with an AI assistant on Arvinder Singh Dhoul's portfolio website. " +
        "Given the conversation, suggest 2-3 short questions (under 60 characters each) the visitor would plausibly ask next, " +
        "written from the visitor's point of view and referring to Arvinder in the third person (\"he\"/\"Arvinder\", never \"you\"), about Arvinder's work, skills, experience, projects, or contacting him. " +
        "Do not repeat questions that were already answered.",
      messages: [...history.slice(-6), { role: "assistant", content: answer }],
      tools: { suggest_follow_ups: followUpTool },
      toolChoice: { type: "tool", toolName: "suggest_follow_ups" },
      maxOutputTokens: 400,
      timeout: 8000,
    });
    const input = toolCalls[0]?.input as { questions?: unknown } | undefined;
    return Array.isArray(input?.questions)
      ? input.questions.filter((q): q is string => typeof q === "string" && q.length <= 100).slice(0, 3)
      : [];
  } catch (err) {
    console.warn("[chat api] follow-up suggestions failed:", err);
    return [];
  }
}
