import { useEffect, useState } from "react";
import { Command, Download, Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { meta } from "@/data/portfolioData";
import { openCommandPalette } from "@/lib/siteActions";
import ThemeToggle from "./ThemeToggle";

const navItems = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Capabilities" },
  { id: "projects", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "testimonials", label: "Testimonials" },
  { id: "contact", label: "Contact" },
];

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 120;

      for (let index = navItems.length - 1; index >= 0; index -= 1) {
        const section = document.getElementById(navItems[index].id);
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(navItems[index].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    setIsOpen(false);
  };

  return (
    <nav className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
      <div className="mx-auto max-w-6xl rounded-full border border-foreground/10 bg-background/75 px-4 backdrop-blur-xl sm:px-6">
        <div className="flex h-16 items-center justify-between">
          <button
            onClick={() => scrollToSection("hero")}
            className="whitespace-nowrap font-semibold tracking-tight text-foreground transition hover:text-primary"
          >
            Arvinder Singh Dhoul
          </button>

          <div className="hidden items-center gap-1 lg:flex xl:gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`whitespace-nowrap rounded-full px-3 py-2 text-sm transition xl:px-4 ${
                  activeSection === item.id
                    ? "bg-foreground/10 text-foreground"
                    : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            <button
              onClick={openCommandPalette}
              className="hidden h-9 xl:inline-flex items-center gap-1 rounded-full border border-foreground/10 bg-foreground/5 px-3 text-xs text-muted-foreground transition hover:text-foreground"
              aria-label="Open command palette"
              title="Command palette"
            >
              <Command className="h-3.5 w-3.5" />K
            </button>
            <ThemeToggle />
            <Button variant="outline" size="sm" className="border-foreground/10 bg-foreground/5" asChild>
              <a
                href={meta.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Download className="h-4 w-4" />
                Resume
              </a>
            </Button>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            onClick={() => setIsOpen((current) => !current)}
            className="inline-flex rounded-full border border-foreground/10 bg-foreground/5 p-2 text-muted-foreground transition hover:text-foreground lg:hidden"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          </div>
        </div>

        {isOpen ? (
          <div className="border-t border-foreground/10 py-3 lg:hidden">
            <div className="space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`block w-full rounded-2xl px-4 py-3 text-left text-sm transition ${
                    activeSection === item.id
                      ? "bg-foreground/10 text-foreground"
                      : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <Button variant="outline" className="mt-2 w-full border-foreground/10 bg-foreground/5" asChild>
                <a
                  href={meta.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="h-4 w-4" />
                  Resume
                </a>
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </nav>
  );
};

export default Navigation;
