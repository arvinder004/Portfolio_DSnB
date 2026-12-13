import { lazy, Suspense, useEffect, useState } from "react";

import { OPEN_COMMAND_PALETTE_EVENT } from "@/lib/siteActions";

// cmdk and the palette UI are only downloaded the first time it's opened.
const loadDialog = () => import("./CommandPaletteDialog");
const CommandPaletteDialog = lazy(loadDialog);

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    const show = (next: boolean) => {
      if (next) setHasOpened(true);
      setOpen(next);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((current) => {
          if (!current) setHasOpened(true);
          return !current;
        });
      }
    };
    const onOpen = () => show(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpen);
    };
  }, []);

  if (!hasOpened) return null;

  return (
    <Suspense fallback={null}>
      <CommandPaletteDialog open={open} setOpen={setOpen} />
    </Suspense>
  );
};

export default CommandPalette;
