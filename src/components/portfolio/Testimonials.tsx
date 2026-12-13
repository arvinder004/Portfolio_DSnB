import { useEffect, useRef, useState } from "react";
import { Briefcase, GraduationCap, Linkedin, Quote } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { socials, testimonials, type Testimonial } from "@/data/portfolioData";

const initials = (name: string) =>
  name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const paragraphs = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

const Author = ({ name, role, relationship, date, linkedinUrl, fixedHeight }: Testimonial & { fixedHeight?: boolean }) => (
  // In the grid, reserve room for a wrapped role so dividers line up across cards.
  <figcaption className={`flex items-center gap-4 border-t border-border pt-5 ${fixedHeight ? "min-h-[6.5rem]" : ""}`}>
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-sm font-semibold text-primary">
      {initials(name)}
    </div>
    <div className="min-w-0">
      {linkedinUrl ? (
        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold transition hover:text-primary"
        >
          {name}
          <Linkedin className="h-3.5 w-3.5 text-muted-foreground" aria-label="LinkedIn profile" />
        </a>
      ) : (
        <p className="font-semibold">{name}</p>
      )}
      <p className="text-sm text-muted-foreground">{role}</p>
      {relationship || date ? (
        <p className="mt-0.5 text-xs text-muted-foreground/80">{[relationship, date].filter(Boolean).join(" · ")}</p>
      ) : null}
    </div>
  </figcaption>
);

/** Fixed-height card: the quote is clamped to the same number of lines everywhere, full text opens in a dialog. */
const TestimonialCard = (t: Testimonial) => {
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const measure = () => setClamped(el.scrollHeight > el.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className="glass-card flex h-full flex-col p-6 hover:translate-y-0 sm:p-7">
      <blockquote className="flex flex-1 flex-col">
        <Quote className="h-5 w-5 text-primary/60" aria-hidden="true" />
        <p ref={textRef} className="mt-4 line-clamp-6 text-[0.95rem] leading-7 text-foreground/90">
          {t.quote.replace(/\s*\n+\s*/g, " ")}
        </p>
        <div className="mb-6 mt-3 h-5">
          {clamped ? (
            <button
              onClick={() => setOpen(true)}
              className="text-sm font-medium text-primary transition hover:text-primary/80"
            >
              Read full recommendation
            </button>
          ) : null}
        </div>
      </blockquote>

      <div className="mt-auto">
        <Author {...t} fixedHeight />
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85dvh] max-w-2xl overflow-y-auto">
          <DialogTitle className="sr-only">Recommendation from {t.name}</DialogTitle>
          <DialogDescription className="sr-only">{t.role}</DialogDescription>
          <Quote className="h-5 w-5 text-primary/60" aria-hidden="true" />
          <div className="space-y-3 text-[0.95rem] leading-7 text-foreground/90">
            {paragraphs(t.quote).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <Author {...t} />
        </DialogContent>
      </Dialog>
    </figure>
  );
};

const GROUPS = [
  { key: "industry", label: "Industry", note: "Compucom CSI Systems", icon: Briefcase },
  { key: "academic", label: "Academic", note: "Gyan Ganga Institute of Technology & Sciences", icon: GraduationCap },
] as const;

const Testimonials = () => {
  if (testimonials.length === 0) return null;

  return (
    <section className="section-shell">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <span className="section-kicker">Recommendations</span>
            <h2 className="mt-6 text-4xl font-bold sm:text-5xl">What people I've worked with say.</h2>
            <p className="mt-5 text-lg leading-8 text-muted-foreground">
              {testimonials.length} recommendations from colleagues, managers, and professors, shared on LinkedIn.
            </p>
          </div>
          <a
            href={`${socials.linkedin.replace(/\/$/, "")}/details/recommendations/`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
          >
            <Linkedin className="h-4 w-4" />
            View on LinkedIn
          </a>
        </div>

        {GROUPS.map(({ key, label, note, icon: Icon }) => {
          const items = testimonials.filter((t) => t.group === key);
          if (items.length === 0) return null;
          return (
            <div key={key} className="mt-12">
              <div className="mb-6 flex items-center gap-3">
                <Icon className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{label}</h3>
                <span className="text-sm text-muted-foreground">· {note}</span>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((t) => (
                  <TestimonialCard key={t.name} {...t} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Testimonials;
