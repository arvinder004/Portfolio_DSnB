import { meta } from "@/data/portfolioData";

// Keep in sync with SECTIONS in api/chat.ts
export const SECTIONS = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Capabilities" },
  { id: "projects", label: "Work" },
  { id: "github", label: "GitHub activity" },
  { id: "experience", label: "Experience" },
  { id: "testimonials", label: "Recommendations" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export const sectionLabel = (id: string) => SECTIONS.find((s) => s.id === id)?.label ?? id;

export const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
};

export type ContactDraft = {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
};

export const OPEN_CHAT_EVENT = "open-chat";
export const CLOSE_CHAT_EVENT = "close-chat";
export const PREFILL_CONTACT_EVENT = "prefill-contact";
export const OPEN_COMMAND_PALETTE_EVENT = "open-command-palette";

/** Open the AI chat, optionally sending `question` straight away. */
export const openGlobalChat = (question?: string) => {
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { question } }));
};

export const closeGlobalChat = () => {
  window.dispatchEvent(new Event(CLOSE_CHAT_EVENT));
};

export const prefillContact = (draft: ContactDraft) => {
  window.dispatchEvent(new CustomEvent(PREFILL_CONTACT_EVENT, { detail: draft }));
};

export const openCommandPalette = () => {
  window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE_EVENT));
};

export const openResume = () => {
  window.open(meta.resumeUrl, "_blank", "noopener,noreferrer");
};
