import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bot,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { socials, testimonials } from "@/data/portfolioData";
import { SubstackIcon, XIcon } from "./BrandIcons";
import {
  OPEN_COMMAND_PALETTE_EVENT,
  SECTIONS,
  openGlobalChat,
  openResume,
  scrollToSection,
} from "@/lib/siteActions";

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((current) => !current);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) setSearch("");
  }, [open]);

  // Close the palette first so its focus trap doesn't fight whatever opens next.
  const run = (action: () => void) => {
    setOpen(false);
    setTimeout(action, 150);
  };

  // New tabs and clipboard writes need the click's user activation, so do them synchronously.
  const runNow = (action: () => void) => {
    action();
    setOpen(false);
  };

  const openLink = (url: string) => runNow(() => window.open(url, "_blank", "noopener,noreferrer"));

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(socials.email);
      toast.success("Email copied", { description: socials.email });
    } catch {
      window.location.href = `mailto:${socials.email}`;
    }
  };

  const query = search.trim();
  const isDark = resolvedTheme !== "light";

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Jump to a section, or ask the AI anything…" value={search} onValueChange={setSearch} />
      <CommandList>
        <CommandEmpty>No matching command.</CommandEmpty>

        <CommandGroup heading="AI assistant">
          {/* value includes the query so this item always matches what's typed */}
          <CommandItem value={`ask-ai ${query}`} onSelect={() => run(() => openGlobalChat(query || undefined))}>
            <Bot />
            {query ? (
              <span className="truncate">
                Ask AI: <span className="font-medium">“{query}”</span>
              </span>
            ) : (
              <span>Chat with Arvinder's AI</span>
            )}
            <CommandShortcut>↵</CommandShortcut>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Go to">
          {SECTIONS.filter((s) => s.id !== "testimonials" || testimonials.length > 0).map((section) => (
            <CommandItem key={section.id} value={`go ${section.label}`} onSelect={() => run(() => scrollToSection(section.id))}>
              <ArrowRight />
              {section.label}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Actions">
          <CommandItem value="resume cv download" onSelect={() => runNow(openResume)}>
            <FileText />
            Open resume
          </CommandItem>
          <CommandItem value="copy email address" onSelect={() => runNow(copyEmail)}>
            <Copy />
            Copy email address
          </CommandItem>
          <CommandItem value="contact message write" onSelect={() => run(() => scrollToSection("contact"))}>
            <Mail />
            Send a message
          </CommandItem>
          <CommandItem value="toggle theme dark light mode" onSelect={() => run(() => setTheme(isDark ? "light" : "dark"))}>
            {isDark ? <Sun /> : <Moon />}
            Switch to {isDark ? "light" : "dark"} mode
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Links">
          <CommandItem value="github" onSelect={() => openLink(socials.github)}>
            <Github />
            GitHub
          </CommandItem>
          <CommandItem value="linkedin" onSelect={() => openLink(socials.linkedin)}>
            <Linkedin />
            LinkedIn
          </CommandItem>
          <CommandItem value="x twitter" onSelect={() => openLink(socials.x)}>
            <XIcon />
            X (Twitter)
          </CommandItem>
          <CommandItem value="substack newsletter blog writing" onSelect={() => openLink(socials.substack)}>
            <SubstackIcon />
            Substack
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};

export default CommandPalette;
