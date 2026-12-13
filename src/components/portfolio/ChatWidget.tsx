import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine,
  Bot,
  Check,
  Copy,
  FileText,
  Loader2,
  Mail,
  RotateCcw,
  Send,
  User,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Button } from "@/components/ui/button";
import { meta } from "@/data/portfolioData";
import {
  closeGlobalChat,
  prefillContact,
  scrollToSection,
  sectionLabel,
  type ContactDraft,
} from "@/lib/siteActions";

const SUGGESTED_QUESTIONS = [
  "What is Arvinder's core tech stack?",
  "Tell me about his experience at Compucom.",
  "Can you summarize his recent projects?",
  "What are his most popular GitHub repos?",
  "I'd like to get in touch with him.",
];

const STORAGE_KEY = "portfolio-chat-v1";
const MAX_STORED_MESSAGES = 50;

export type ChatAction =
  | { name: "navigate_to_section"; input: { section: string } }
  | { name: "open_resume"; input: Record<string, never> }
  | { name: "draft_contact_message"; input: ContactDraft };

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: ChatAction[];
  followUps?: string[];
};

type StreamEvent =
  | { type: "text"; text: string }
  | { type: "action"; name: string; input: Record<string, unknown> }
  | { type: "error" };

// crypto.randomUUID only exists in secure contexts (https/localhost), not e.g. http://192.168.x.x
const newId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

const ERROR_TEXT = "Sorry, I encountered an error. Please try again later.";

const loadMessages = (): Message[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveMessages = (messages: Message[]) => {
  try {
    if (messages.length === 0) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_STORED_MESSAGES)));
  } catch {
    // Storage full or unavailable (private mode) — persistence is best-effort.
  }
};

/** Run the side effects the assistant asked for, once its reply has finished streaming. */
const runAutoActions = (actions: ChatAction[] | undefined) => {
  if (!actions?.length) return;
  const draft = actions.find((a) => a.name === "draft_contact_message");
  const nav = actions.find((a) => a.name === "navigate_to_section");
  if (!draft && !nav) return;

  // Give the visitor a beat to read the reply before the chat closes.
  setTimeout(() => {
    closeGlobalChat();
    setTimeout(() => {
      if (draft) prefillContact(draft.input as ContactDraft);
      else if (nav) scrollToSection((nav.input as { section: string }).section);
    }, 250);
  }, 1200);
};

const ActionChips = ({ actions }: { actions: ChatAction[] }) => {
  const chipClass =
    "inline-flex items-center gap-1.5 rounded-[0.25rem] border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition hover:bg-primary/20";
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {actions.map((action, i) => {
        if (action.name === "open_resume") {
          return (
            <a key={i} href={meta.resumeUrl} target="_blank" rel="noopener noreferrer" className={chipClass}>
              <FileText className="h-3.5 w-3.5" />
              Open resume
            </a>
          );
        }
        if (action.name === "navigate_to_section") {
          const section = action.input.section;
          return (
            <button
              key={i}
              className={chipClass}
              onClick={() => {
                closeGlobalChat();
                setTimeout(() => scrollToSection(section), 250);
              }}
            >
              <ArrowDownToLine className="h-3.5 w-3.5" />
              Go to {sectionLabel(section)}
            </button>
          );
        }
        if (action.name === "draft_contact_message") {
          return (
            <button
              key={i}
              className={chipClass}
              onClick={() => {
                closeGlobalChat();
                setTimeout(() => prefillContact(action.input), 250);
              }}
            >
              <Mail className="h-3.5 w-3.5" />
              Review drafted message
            </button>
          );
        }
        return null;
      })}
    </div>
  );
};

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // Clipboard blocked; nothing useful to do.
        }
      }}
      className="inline-flex items-center gap-1 text-xs text-muted-foreground transition hover:text-foreground"
      aria-label="Copy answer"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
};

type ChatWidgetProps = {
  /** A question to send as soon as the widget mounts (e.g. from the command palette). */
  initialQuestion?: string;
  onInitialQuestionSent?: () => void;
};

const ChatWidget = ({ initialQuestion, onInitialQuestionSent }: ChatWidgetProps) => {
  const [messages, setMessages] = useState<Message[]>(loadMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  // On touch devices, focusing the input pops the keyboard over the conversation,
  // so only auto-focus where there's a mouse/trackpad.
  const focusInput = useCallback(() => {
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(focusInput, 100);
    return () => clearTimeout(timeout);
  }, [focusInput]);

  useEffect(() => {
    if (!isLoading) {
      focusInput();
      saveMessages(messages);
    }
  }, [isLoading, messages, focusInput]);

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({
      top: scrollContainerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  const updateAssistant = (id: string, update: (m: Message) => Message) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? update(m) : m)));
  };

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      const userMessage: Message = { id: newId(), role: "user", content };
      const history = [...messagesRef.current, userMessage];
      const assistantId = newId();
      setMessages([...history, { id: assistantId, role: "assistant", content: "" }]);
      setInput("");
      setIsLoading(true);

      const actions: ChatAction[] = [];
      let failed = false;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history.map(({ role, content }) => ({ role, content })),
          }),
        });

        if (!res.ok || !res.body) throw new Error(`Chat request failed (${res.status})`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        const handleEvent = (event: StreamEvent) => {
          if (event.type === "text") {
            updateAssistant(assistantId, (m) => ({ ...m, content: m.content + event.text }));
          } else if (event.type === "action") {
            if (event.name === "suggest_follow_ups") {
              const questions = (event.input.questions as unknown[] | undefined)
                ?.filter((q): q is string => typeof q === "string")
                .slice(0, 3);
              if (questions?.length) updateAssistant(assistantId, (m) => ({ ...m, followUps: questions }));
            } else if (
              event.name === "navigate_to_section" ||
              event.name === "open_resume" ||
              event.name === "draft_contact_message"
            ) {
              const action = { name: event.name, input: event.input } as ChatAction;
              actions.push(action);
              updateAssistant(assistantId, (m) => ({ ...m, actions: [...(m.actions ?? []), action] }));
            }
          } else if (event.type === "error") {
            failed = true;
          }
        };

        for (;;) {
          const { value, done } = await reader.read();
          if (value) buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = done ? "" : (lines.pop() ?? "");
          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              handleEvent(JSON.parse(line));
            } catch {
              // Ignore malformed lines rather than killing the whole reply.
            }
          }
          if (done) break;
        }
      } catch (error) {
        console.error("Chat error:", error);
        failed = true;
      }

      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== assistantId) return m;
          if (m.content.trim()) return m;
          // Tools only, no text: say what happened instead of leaving an empty bubble.
          if (!failed && m.actions?.length) return { ...m, content: "Done — see below." };
          return { ...m, content: ERROR_TEXT };
        })
      );
      setIsLoading(false);
      if (!failed) runAutoActions(actions);
    },
    [isLoading]
  );

  // Send a question handed to us from outside (command palette, hero CTA, ...).
  const sentInitialRef = useRef<string | undefined>();
  useEffect(() => {
    if (!initialQuestion) {
      sentInitialRef.current = undefined;
    } else if (sentInitialRef.current !== initialQuestion) {
      sentInitialRef.current = initialQuestion;
      sendMessage(initialQuestion);
      onInitialQuestionSent?.();
    }
  }, [initialQuestion, sendMessage, onInitialQuestionSent]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessage(input);
  };

  const resetChat = () => {
    setMessages([]);
    saveMessages([]);
    focusInput();
  };

  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;

  return (
    <div className="mx-auto h-full w-full max-w-full animate-fade-in-up sm:h-auto">
      {/* Phones: fill the dialog (sized to the visible viewport). Larger screens: a floating panel. */}
      <div className="flex h-full w-full flex-col overflow-hidden bg-background shadow-lg sm:h-[80vh] sm:max-h-[850px] sm:rounded-[0.25rem] sm:border sm:border-border">
        {/* Header */}
        <div className="relative flex shrink-0 items-center justify-center border-b border-border bg-secondary px-4 py-4">
          {messages.length > 0 ? (
            <button
              onClick={resetChat}
              disabled={isLoading}
              className="absolute left-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New chat
            </button>
          ) : null}
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <span className="font-medium text-foreground tracking-wide">Ask Arvinder's AI</span>
          </div>
        </div>

        {/* Messages Area */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-foreground/10"
        >
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-[0.25rem] bg-secondary p-4 border border-border">
                <Bot className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mb-2 font-medium text-foreground">Hi there!</h3>
              <p className="mb-6 text-sm text-muted-foreground">
                I'm Arvinder's AI assistant. Ask me anything about his experience, projects, or skills —
                I can also show you around the site or draft a message to him.
              </p>
              <div className="flex flex-col gap-2 w-full">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    disabled={isLoading}
                    className="rounded-[0.25rem] border border-border bg-secondary px-3 py-2 text-left text-sm text-foreground transition hover:bg-card hover:border-primary/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {messages.map((m) => {
                const isUser = m.role === "user";
                const isStreaming = isLoading && m.id === lastAssistantId;
                if (!isUser && !m.content && isStreaming && !m.actions?.length) {
                  return (
                    <div key={m.id} className="flex gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.25rem] border border-border bg-secondary text-foreground">
                        <Bot className="h-4 w-4" />
                      </div>
                      <div className="flex items-center justify-center rounded-[0.25rem] border border-border bg-secondary px-4 py-2">
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={m.id} className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.25rem] border ${
                        isUser
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-secondary text-foreground border-border"
                      }`}
                    >
                      {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>
                    <div className={`flex min-w-0 max-w-[85%] flex-col ${isUser ? "items-end" : "items-start"}`}>
                      <div
                        className={`max-w-full rounded-[0.25rem] border px-4 py-2 text-left text-sm [overflow-wrap:anywhere] ${
                          isUser
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-secondary text-foreground border-border"
                        }`}
                      >
                        {isUser ? (
                          m.content
                        ) : (
                          <div className="max-w-none text-sm leading-relaxed">
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              components={{
                                p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                                ul: ({ node, ...props }) => <ul className="mb-2 ml-4 list-disc last:mb-0" {...props} />,
                                ol: ({ node, ...props }) => <ol className="mb-2 ml-4 list-decimal last:mb-0" {...props} />,
                                li: ({ node, ...props }) => <li className="mb-1 last:mb-0" {...props} />,
                                a: ({ node, ...props }) => (
                                  <a className="text-primary underline" target="_blank" rel="noopener noreferrer" {...props} />
                                ),
                                table: ({ node, ...props }) => (
                                  <div className="my-4 w-full overflow-x-auto rounded-[0.25rem] border border-border">
                                    <table className="w-full text-left text-sm" {...props} />
                                  </div>
                                ),
                                thead: ({ node, ...props }) => <thead className="bg-secondary text-xs uppercase" {...props} />,
                                tbody: ({ node, ...props }) => <tbody className="divide-y divide-border" {...props} />,
                                tr: ({ node, ...props }) => <tr className="transition-colors hover:bg-card" {...props} />,
                                th: ({ node, ...props }) => <th className="px-4 py-3 font-medium text-foreground" {...props} />,
                                td: ({ node, ...props }) => <td className="px-4 py-3" {...props} />,
                              }}
                            >
                              {m.content}
                            </ReactMarkdown>
                          </div>
                        )}
                      </div>

                      {!isUser && m.actions?.length ? <ActionChips actions={m.actions} /> : null}

                      {!isUser && !isStreaming && m.content ? (
                        <div className="mt-1.5">
                          <CopyButton text={m.content} />
                        </div>
                      ) : null}

                      {!isUser && !isLoading && m.id === lastAssistantId && m.followUps?.length ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {m.followUps.map((q) => (
                            <button
                              key={q}
                              onClick={() => sendMessage(q)}
                              className="rounded-full border border-border bg-background px-3 py-1.5 text-left text-xs text-foreground transition hover:border-primary/50 hover:bg-secondary"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="shrink-0 border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 rounded-[0.25rem] border border-border bg-secondary p-1"
          >
            <input
              ref={inputRef}
              className="flex-1 bg-transparent px-3 py-2 text-base sm:text-sm text-foreground outline-none placeholder:text-muted-foreground"
              value={input}
              placeholder="Ask me anything..."
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
            />
            <Button
              id="chat-submit-btn"
              type="submit"
              size="icon"
              disabled={isLoading || !input?.trim()}
              className="h-8 w-8 shrink-0 rounded-[0.25rem] bg-primary hover:bg-primary/90 transition-colors"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatWidget;
