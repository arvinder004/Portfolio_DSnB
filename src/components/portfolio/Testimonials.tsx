import { useState } from "react";
import { Briefcase, GraduationCap, Linkedin, Quote } from "lucide-react";

import { socials, testimonials, type Testimonial } from "@/data/portfolioData";

const PREVIEW_CHARS = 380;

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

/** Cut at a word boundary so the collapsed preview never ends mid-word. */
const preview = (text: string) => {
  const flat = text.replace(/\s*\n+\s*/g, " ");
  if (flat.length <= PREVIEW_CHARS) return flat;
  const cut = flat.slice(0, PREVIEW_CHARS);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "")}…`;
};

const TestimonialCard = ({ name, role, relationship, date, quote, linkedinUrl }: Testimonial) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = quote.length > PREVIEW_CHARS + 40;
  const showFull = expanded || !isLong;

  return (
    <figure className="glass-card mb-6 flex break-inside-avoid flex-col gap-6 p-6 hover:translate-y-0 sm:p-7">
      <blockquote>
        <Quote className="h-5 w-5 text-primary/60" aria-hidden="true" />
        <div className="mt-4 space-y-3 text-[0.95rem] leading-7 text-foreground/90">
          {showFull ? paragraphs(quote).map((p, i) => <p key={i}>{p}</p>) : <p>{preview(quote)}</p>}
        </div>
        {isLong ? (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="mt-3 text-sm font-medium text-primary transition hover:text-primary/80"
            aria-expanded={expanded}
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        ) : null}
      </blockquote>

      <figcaption className="flex items-center gap-4 border-t border-border pt-5">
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
              <div className="gap-6 md:columns-2 lg:columns-3">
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
