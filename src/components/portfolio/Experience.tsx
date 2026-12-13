import { BookOpen, BriefcaseBusiness, MapPin } from "lucide-react";

import { achievements, education, experiences, research } from "@/data/portfolioData";

const Experience = () => {
  return (
    <section className="section-shell">
      <div className="mx-auto max-w-6xl">
        <div className="section-panel">
          <div className="max-w-3xl animate-fade-in-up">
            <span className="section-kicker">Experience</span>
            <h2 className="mt-6 text-4xl font-bold sm:text-5xl">Recent roles, education, and research work.</h2>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-6">
              {experiences.map((item) => (
                <article key={`${item.company}-${item.role}`} className="glass-card p-6 sm:p-7">
                  <div className="flex items-start gap-4">
                    <div className="rounded-2xl border border-foreground/10 bg-foreground/5 p-3 text-primary">
                      <BriefcaseBusiness className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm uppercase tracking-[0.22em] text-accent">{item.period}</p>
                      <h3 className="mt-2 text-2xl font-semibold">{item.role}</h3>
                      <p className="mt-1 text-sm text-foreground/90">{item.company}</p>
                      <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        {item.location}
                      </div>
                    </div>
                  </div>
                  <ul className="mt-6 space-y-3 text-sm leading-7 text-muted-foreground">
                    {item.points.map((point) => (
                      <li key={point} className="flex items-start gap-3">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <div className="space-y-6">
              <article className="glass-card p-6 sm:p-7">
                <div className="flex items-start gap-4">
                  <div className="rounded-2xl border border-foreground/10 bg-foreground/5 p-3 text-primary">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-[0.22em] text-accent">Education</p>
                    <h3 className="mt-2 text-2xl font-semibold">{education.degree}</h3>
                    <p className="mt-1 text-sm text-foreground/90">{education.institution}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{education.period}</p>
                    <p className="mt-2 text-xs text-muted-foreground/70">{education.note}</p>
                  </div>
                </div>
              </article>

              <article className="glass-card p-6 sm:p-7">
                <p className="text-sm uppercase tracking-[0.22em] text-accent">Research</p>
                <ul className="mt-5 space-y-4 text-sm leading-7 text-muted-foreground">
                  {research.map((item) => (
                    <li key={item.title} className="flex items-start gap-3">
                      <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                      <span>
                        <span className="mr-2 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs text-primary">
                          {item.status}
                        </span>
                        {item.title}
                        {item.venue ? (
                          <span className="ml-1 text-xs text-muted-foreground/60">— {item.venue}</span>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="glass-card p-6 sm:p-7">
                <p className="text-sm uppercase tracking-[0.22em] text-accent">Highlights</p>
                <ul className="mt-5 space-y-4 text-sm leading-7 text-muted-foreground">
                  {achievements.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
