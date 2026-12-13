import Navigation from '@/components/portfolio/Navigation';
import Hero from '@/components/portfolio/Hero';
import About from '@/components/portfolio/About';
import Skills from '@/components/portfolio/Skills';
import Projects from '@/components/portfolio/Projects';
import Experience from '@/components/portfolio/Experience';
import Contact from '@/components/portfolio/Contact';
import Footer from '@/components/portfolio/Footer';
import AnimatedBackground from '@/components/portfolio/AnimatedBackground';
import SocialSidebar from '@/components/portfolio/SocialSidebar';
import GlobalChat from '@/components/portfolio/GlobalChat';
import { openGlobalChat } from '@/lib/siteActions';
import { Button } from '@/components/ui/button';
import GitHubStats from '@/components/portfolio/GitHubStats';
import CommandPalette from '@/components/portfolio/CommandPalette';
import Testimonials from '@/components/portfolio/Testimonials';
import { testimonials } from '@/data/portfolioData';

const Index = () => {
  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden">
      <AnimatedBackground />
      <Navigation />
      <SocialSidebar />
      <GlobalChat />
      <CommandPalette />
      
      <main className="relative z-10">
        <section id="chat-intro" className="relative flex min-h-[100dvh] flex-col items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="absolute inset-0 hero-gradient" />
          
          <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center justify-center pt-10">
            <div className="animate-fade-in-up shrink-0 text-center">
              <span className="section-kicker">Interactive Experience</span>
              <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-glow sm:text-5xl md:text-6xl">
                This is not a regular portfolio website.
              </h1>
              <p className="mt-5 mb-8 text-lg text-muted-foreground sm:text-xl">
                I'm an AI Engineer, so I built an AI to answer your questions.
              </p>
            </div>
            
            <div className="mt-8 flex w-full flex-col items-center gap-6 animate-fade-in-up stagger-1">
              <Button size="lg" className="h-14 px-8 text-lg bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => openGlobalChat()}>
                Experience the Future
              </Button>
              <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                — OR —
              </p>
              <button 
                onClick={() => document.getElementById("hero")?.scrollIntoView({ behavior: "smooth" })}
                className="text-sm font-bold uppercase tracking-widest text-foreground underline decoration-2 underline-offset-4 transition-colors hover:text-primary"
              >
                Scroll in the old fashioned way
              </button>
            </div>
          </div>
        </section>
        <section id="hero">
          <Hero />
        </section>
        
        <section id="about">
          <About />
        </section>
        
        <section id="skills">
          <Skills />
        </section>
        
        <section id="projects">
          <Projects />
        </section>
        
        <section id="github" className="scroll-mt-24">
          <GitHubStats />
        </section>

        <section id="experience">
          <Experience />
        </section>
        
        {testimonials.length > 0 ? (
          <section id="testimonials">
            <Testimonials />
          </section>
        ) : null}

        <section id="contact">
          <Contact />
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;
