# Arvinder Singh Dhoul - AI Engineer Portfolio

A modern, high-performance, and AI-integrated portfolio website for Arvinder Singh Dhoul, built with cutting-edge web technologies and designed with a premium Architectural (Slate & Terracotta) theme.

## 🚀 Features

- **AI-Powered Global Chat**: An interactive AI assistant powered by Groq and the Vercel AI SDK, utilizing a custom system prompt built from the portfolio's data. It can answer questions about experience, projects, skills, and contact information.
- **Architectural UI Design**: A bespoke, highly-polished theme built with Tailwind CSS. It avoids typical "glassmorphism" tropes in favor of a unique Slate & Rust palette, snappy spring-based micro-interactions, and asymmetric layouts.
- **Editorial typography**: Instrument Serif for display headings, Geist for body text and Geist Mono for auto-numbered section labels and stats, over a subtle film-grain background. Sections fade in on scroll with CSS scroll-driven animations (no JS, respects reduced motion).
- **Single Source of Truth**: All portfolio content (experience, projects, skills, bio) is managed centrally in `src/data/portfolioData.ts`, making updates seamless.
- **Dynamic Contact Form**: Integrated with Resend API for reliable, direct-to-inbox email delivery.
- **Agentic chat actions**: The assistant uses tool calling to act on the page — scrolling to sections, offering the resume, and drafting a message into the contact form for the visitor to review. Follow-up questions are generated as structured data and shown as clickable chips. Conversations persist in `localStorage`.
- **Live GitHub section**: A nightly cron (`api/sync-github.ts`) stores repo stats, languages and the contribution calendar in Redis; `api/github-stats.ts` serves them (CDN-cached) to the "Live from GitHub" section. The contribution heatmap needs `GITHUB_PAT`.
- **Command palette**: Press ⌘K / Ctrl+K to jump to sections, ask the AI a question, copy the email, open the resume, or switch theme.
- **Light & dark themes** via `next-themes` (dark by default).
- **Markdown Chat Support**: The AI chat supports rich markdown formatting and tables via `react-markdown` and `remark-gfm`.

## 🛠 Tech Stack

- **Frontend**: React 18, Vite, TypeScript
- **Styling**: Tailwind CSS, Shadcn UI (only the components in use), `next-themes`
- **AI Integration**: Vercel AI SDK, Groq (`openai/gpt-oss-120b`)
- **Backend/API**: Vercel serverless functions in `api/` (Node runtime)
- **Data/State**: React Query, Vercel KV (for live GitHub stats)
- **Deployment**: Vercel

## 💻 Getting Started Locally

`npm run dev` serves the real `api/` handlers (chat, contact, GitHub stats) through a small Vite plugin in `vite.config.ts`, so the Vercel CLI isn't required.

### Prerequisites
- Node.js 18+

### Setup Instructions

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Set up your environment variables. Create a `.env` file in the root directory:
   ```env
   # Required for AI Chat
   GROQ_API_KEY=your_groq_api_key

   # Required for Contact Form
   RESEND_API_KEY=your_resend_api_key
   CONTACT_FROM_EMAIL=your_verified_resend_domain_email
   CONTACT_TO_EMAIL=your_personal_email

   # Optional: Redis for the live GitHub section (hidden without it)
   KV_REDIS_URL=redis://...
   GITHUB_PAT=...      # enables the contribution heatmap
   CRON_SECRET=...     # protects /api/sync-github
   ```

3. Start the dev server:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:8080`.

## 📁 Project Structure

- `/src/data/portfolioData.ts`: The central data hub for the entire site.
- `/src/components/portfolio`: All custom UI components, including the `GlobalChat` widget.
- `/src/pages/Index.tsx`: The main landing page layout.
- `/api/chat.ts`: AI chat — tool calling and NDJSON streaming.
- `/api/sync-github.ts`, `/api/github-stats.ts`: nightly GitHub sync to Redis and the public read endpoint.
- `/api/contact.ts`: contact form delivery via Resend.
- `/src/index.css`: The core styling file containing the Architectural theme variables.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
