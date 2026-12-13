import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Loader2, MessageCircle, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { CLOSE_CHAT_EVENT, OPEN_CHAT_EVENT } from "@/lib/siteActions";

// The chat (with its markdown renderer) is split out of the main bundle. It's
// prefetched when the browser is idle or the visitor reaches for the button.
const loadChatWidget = () => import("./ChatWidget");
const ChatWidget = lazy(loadChatWidget);

const ChatFallback = () => (
  <div className="flex h-full w-full items-center justify-center bg-background sm:h-[80vh] sm:max-h-[850px] sm:rounded-[0.25rem] sm:border sm:border-border">
    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
  </div>
);


const popups = [
  "Hey! Ask me about Arvinder's experience.",
  "Want to know my tech stack?",
  "I'm an AI. Chat with me!",
  "Curious about recent projects? Ask away."
];

const GlobalChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [popupText, setPopupText] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | undefined>();

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const question = (event as CustomEvent<{ question?: unknown } | null>).detail?.question;
      if (typeof question === "string" && question.trim()) setPendingQuestion(question.trim());
      setIsOpen(true);
    };
    const handleClose = () => setIsOpen(false);
    window.addEventListener(OPEN_CHAT_EVENT, handleOpen);
    window.addEventListener(CLOSE_CHAT_EVENT, handleClose);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, handleOpen);
      window.removeEventListener(CLOSE_CHAT_EVENT, handleClose);
    };
  }, []);

  useEffect(() => {
    const prefetch = () => void loadChatWidget();
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 5000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(prefetch, 3000);
    return () => clearTimeout(t);
  }, []);

  const clearPendingQuestion = useCallback(() => setPendingQuestion(undefined), []);

  // Mobile browsers don't shrink the layout viewport for the on-screen keyboard or
  // collapsing toolbars; track the *visible* viewport so the full-screen chat
  // (and its input) always fits on screen.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!isOpen || !vv) return;
    const root = document.documentElement;
    const sync = () => {
      root.style.setProperty("--chat-vh", `${vv.height}px`);
      root.style.setProperty("--chat-top", `${vv.offsetTop}px`);
    };
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      root.style.removeProperty("--chat-vh");
      root.style.removeProperty("--chat-top");
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setShowPopup(false);
      return;
    }

    // Timely popup logic
    const interval = setInterval(() => {
      const randomPopup = popups[Math.floor(Math.random() * popups.length)];
      setPopupText(randomPopup);
      setShowPopup(true);

      // Hide popup after 6 seconds
      setTimeout(() => setShowPopup(false), 6000);
    }, 15000); // every 15 seconds

    return () => clearInterval(interval);
  }, [isOpen]);

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 animate-fade-in-up stagger-3">
        {/* Timely Pop-up */}
        <div
          className={`transition-all duration-300 ease-in-out origin-bottom-right ${
            showPopup ? "scale-100 opacity-100" : "scale-0 opacity-0"
          }`}
        >
          <div className="relative rounded-[0.25rem] border border-border bg-card p-3 shadow-lg mr-2 mb-2">
            <p className="text-sm font-medium text-foreground">{popupText}</p>
            <button
              onClick={() => setShowPopup(false)}
              className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground transition-colors hover:bg-destructive/80"
            >
              <X className="h-3 w-3" />
            </button>
            {/* Triangle pointing to button */}
            <div className="absolute -bottom-[9px] right-6 h-4 w-4 rotate-45 border-b border-r border-border bg-card"></div>
          </div>
        </div>

        {/* Floating Action Button */}
        <button
          onClick={() => setIsOpen(true)}
          onPointerEnter={() => void loadChatWidget()}
          onFocus={() => void loadChatWidget()}
          aria-label="Open AI chat"
          className="group flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105"
        >
          <MessageCircle className="h-6 w-6 transition-transform group-hover:scale-110" />
        </button>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          // Don't pop the keyboard on touch devices just because the chat opened.
          onOpenAutoFocus={(e) => {
            if (!window.matchMedia("(pointer: fine)").matches) e.preventDefault();
          }}
          className="w-[90vw] max-w-5xl gap-0 border-none bg-transparent p-0 shadow-none sm:rounded-none max-sm:left-0 max-sm:top-[var(--chat-top,0px)] max-sm:h-[var(--chat-vh,100dvh)] max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:grid-rows-[minmax(0,1fr)] max-sm:data-[state=closed]:slide-out-to-left-0 max-sm:data-[state=closed]:slide-out-to-top-0 max-sm:data-[state=open]:slide-in-from-left-0 max-sm:data-[state=open]:slide-in-from-top-0"
        >
          <DialogTitle className="sr-only">Chat with Arvinder's AI</DialogTitle>
          <DialogDescription className="sr-only">An AI assistant to answer questions about Arvinder's portfolio and experience.</DialogDescription>
          <Suspense fallback={<ChatFallback />}>
            <ChatWidget initialQuestion={pendingQuestion} onInitialQuestionSent={clearPendingQuestion} />
          </Suspense>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default GlobalChat;
