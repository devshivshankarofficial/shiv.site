"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Github,
  Linkedin,
  Mail,
  Sparkles,
  Youtube,
  Globe2,
  BookOpenText,
  Rocket,
  PenTool,
} from "lucide-react";

/* ---------------- Gooey SVG Filter (used by liquid badges/buttons) ---------------- */
const GooFilter: React.FC = () => (
  <svg width="0" height="0" className="absolute">
    <filter id="goo">
      <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
      <feColorMatrix
        in="blur"
        mode="matrix"
        values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -8"
        result="goo"
      />
      <feBlend in="SourceGraphic" in2="goo" />
    </filter>
  </svg>
);

/* ---------------- Metaballs / Liquid Canvas Background (TS-safe) ---------------- */
const LiquidBackground: React.FC<{ className?: string }> = ({ className = "" }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", onResize);

    const balls = Array.from({ length: 6 }).map((_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.7,
      vy: (Math.random() - 0.5) * 0.7,
      r: Math.random() * 140 + 120,
      hue: 200 + i * 20,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // background gradient from CSS vars
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(
        0,
        getComputedStyle(document.documentElement).getPropertyValue("--liquid-a") || "#0ea5e9"
      );
      g.addColorStop(
        1,
        getComputedStyle(document.documentElement).getPropertyValue("--liquid-b") || "#8b5cf6"
      );
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.12 as any;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1 as any;

      // metaballs
      (ctx as any).globalCompositeOperation = "lighter";
      balls.forEach((b) => {
        b.x += b.vx;
        b.y += b.vy;
        if (b.x < -b.r) b.x = width + b.r;
        if (b.x > width + b.r) b.x = -b.r;
        if (b.y < -b.r) b.y = height + b.r;
        if (b.y > height + b.r) b.y = -b.r;

        const radial = ctx.createRadialGradient(b.x, b.y, b.r * 0.1, b.x, b.y, b.r);
        radial.addColorStop(0, `hsla(${b.hue}, 95%, 60%, 0.8)`);
        radial.addColorStop(1, `hsla(${b.hue + 30}, 95%, 60%, 0)`);
        ctx.fillStyle = radial;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });
      (ctx as any).globalCompositeOperation = "source-over";

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", onResize);
    };
  }, [mounted]);

  return (
    <div className={`absolute inset-0 -z-10 overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full block" />
      {/* subtle overlay to make text pop */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/40 to-background/60" />
    </div>
  );
};

/* ---------------- Pill / Badge with Gooey micro-dots ---------------- */
const GooPill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="goo relative inline-flex items-center gap-1 px-4 py-2 rounded-full text-sm font-medium text-white">
    <span className="absolute -left-2 w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
    <span className="absolute -right-3 top-1.5 w-2.5 h-2.5 rounded-full bg-fuchsia-500 animate-pulse" />
    <span className="bg-gradient-to-r from-cyan-500 to-fuchsia-500 px-4 py-2 rounded-full">
      {children}
    </span>
  </div>
);

/* ---------------- Section Wrapper ---------------- */
const Section: React.FC<{
  id: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ id, eyebrow, title, subtitle, children }) => (
  <section id={id} className="relative py-20 sm:py-28">
    <div className="max-w-6xl mx-auto px-4">
      <div className="mb-10">
        {eyebrow && (
          <div className="mb-3">
            <GooPill>{eyebrow}</GooPill>
          </div>
        )}
        {title && (
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent">
              {title}
            </span>
          </h2>
        )}
        {subtitle && (
          <p className="mt-4 text-neutral-400 max-w-2xl leading-relaxed">{subtitle}</p>
        )}
      </div>
      {children}
    </div>
  </section>
);

/* ---------------- Simple Card ---------------- */
const Card: React.FC<{
  icon: any;
  title: string;
  desc: string;
  cta?: string;
  href?: string;
}> = ({ icon: Icon, title, desc, cta, href }) => (
  <motion.a
    href={href || "#"}
    whileHover={{ y: -6, scale: 1.01 }}
    className="group relative block rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm p-6 overflow-hidden"
  >
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-fuchsia-500/10" />
    <div className="relative z-10 flex items-start gap-4">
      <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/20 to-fuchsia-500/20">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-neutral-400">{desc}</p>
        {cta && (
          <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-cyan-400">
            {cta} <ArrowRight className="w-4 h-4" />
          </span>
        )}
      </div>
    </div>
  </motion.a>
);

/* ---------------- Nav ---------------- */
const Nav: React.FC = () => {
  const items = [
    { href: "#about", label: "About" },
    { href: "#projects", label: "Projects" },
    { href: "#writing", label: "Writing" },
    { href: "#contact", label: "Contact" },
  ];
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 backdrop-blur supports-[backdrop-filter]:bg-background/50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <a href="#home" className="font-bold text-lg tracking-tight">
          <span className="bg-gradient-to-r from-cyan-400 to-fuchsia-400 bg-clip-text text-transparent">
            Shiv.dev
          </span>
        </a>
        <nav className="hidden sm:flex items-center gap-6 text-sm">
          {items.map((it) => (
            <a key={it.href} href={it.href} className="text-neutral-400 hover:text-white">
              {it.label}
            </a>
          ))}
          <a
            href="#contact"
            className="ml-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/60 hover:bg-accent/50 transition"
          >
            <Sparkles className="w-4 h-4" /> Hire / Collaborate
          </a>
        </nav>
      </div>
    </header>
  );
};

/* ---------------- Hero ---------------- */
const Hero: React.FC = () => {
  return (
    <section id="home" className="relative min-h-[78vh] flex items-center">
      <LiquidBackground />
      <div className="max-w-6xl mx-auto px-4 py-24 grid md:grid-cols-12 gap-8">
        <div className="md:col-span-7">
          <div className="mb-4">
            <GooPill>Building SwaraConnects · Student Founder</GooPill>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black leading-tight tracking-tight">
            Hi, I’m{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent">
              Shiv Shankar Dev
            </span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-neutral-400 max-w-2xl">
            High-schooler from Bihar, based in Kota. Preparing for JEE (Main + Advanced) at Allen, and
            building <span className="font-semibold">SwaraConnects</span> — a living ecosystem where students
            connect by capability, not popularity. Focused on distraction-free social learning, entry quizzes,
            and peer-matched study groups.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3 goo">
            <a
              href="#projects"
              className="relative inline-flex items-center gap-2 px-5 py-3 rounded-full text-white bg-gradient-to-r from-cyan-500 to-fuchsia-500"
            >
              Explore my work <ArrowRight className="w-5 h-5" />
            </a>
            <a
              href="#contact"
              className="relative inline-flex items-center gap-2 px-5 py-3 rounded-full border border-border/60 hover:bg-accent/50"
            >
              Contact <Mail className="w-5 h-5" />
            </a>
          </div>
          <div className="mt-6 flex items-center gap-4 text-neutral-400">
            <a href="https://github.com/" className="hover:text-white" aria-label="GitHub">
              <Github className="w-5 h-5" />
            </a>
            <a
              href="https://www.linkedin.com/in/shiv-shankar-dev"
              className="hover:text-white"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-5 h-5" />
            </a>
            <a href="https://youtube.com/" className="hover:text-white" aria-label="YouTube">
              <Youtube className="w-5 h-5" />
            </a>
            <a href="https://devshiva.site" className="hover:text-white" aria-label="Website">
              <Globe2 className="w-5 h-5" />
            </a>
          </div>
        </div>
        <div className="md:col-span-5">
          {/* Liquid avatar card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative aspect-square rounded-3xl border border-border/60 bg-card/70 backdrop-blur overflow-hidden"
          >
            <GooFilter />
            <div className="absolute inset-0 goo">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full bg-gradient-to-br from-cyan-500/70 to-fuchsia-500/70"
                  animate={{
                    x: [Math.random() * 220, Math.random() * 260],
                    y: [Math.random() * 220, Math.random() * 260],
                    borderRadius: ["40% 60% 60% 40%", "60% 40% 40% 60%"],
                  }}
                  transition={{ duration: 6 + i, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                  style={{ width: 180, height: 180, left: 40 + i * 10, top: 40 + i * 8 }}
                />
              ))}
            </div>
            <div className="absolute inset-0 grid place-items-center">
              <div className="text-center">
                <div className="text-xs uppercase tracking-widest text-neutral-400 mb-2">Now Building</div>
                <div className="text-2xl font-bold">SwaraConnects</div>
                <div className="mt-2 text-sm text-neutral-400">Student social-learning ecosystem</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

/* ---------------- About ---------------- */
const About: React.FC = () => (
  <Section
    id="about"
    eyebrow="About"
    title="Student Founder • JEE Aspirant • Builder"
    subtitle="Originally from Bihar, living in Kota. I believe the right peer group can transform a student’s life. I’m designing tech that makes focused learning feel social, fun, and addictive—in a good way."
  >
    <div className="grid md:grid-cols-12 gap-6">
      <div className="md:col-span-7 space-y-4 text-sm leading-relaxed text-neutral-400">
        <p>
          In classrooms, only a few voices are heard. Many curious students stay silent—not because they lack
          ability, but because they lack the right environment and peers. This insight drives my work.
        </p>
        <p>
          I explored Discord and other platforms; great for general communities, but not engineered for academic
          depth: noisy feeds, minimal learning structure, and missing peer-matching.
        </p>
        <p>
          With SwaraConnects, I’m building a living ecosystem where students connect by capability, clear entry
          quizzes, join matched groups, and grow through discussions, doubt-solving, and weekly challenges.
        </p>
      </div>
      <div className="md:col-span-5 grid gap-4">
        <Card
          icon={Rocket}
          title="SwaraConnects"
          desc="Peer-matched study groups, entry quizzes, weekly quests, and distraction-free social learning."
          cta="See roadmap →"
          href="#projects"
        />
        <Card
          icon={BookOpenText}
          title="JEE Focus"
          desc="Daily problem-solving ritual, error logs, spaced revision, and concept mastery—no shortcuts."
          cta="View my system →"
          href="#projects"
        />
        <Card
          icon={PenTool}
          title="Content & Writing"
          desc="YouTube and essays on learning systems, AI tools for students, and founder life in public."
          cta="Browse writing →"
          href="#writing"
        />
      </div>
    </div>
  </Section>
);

/* ---------------- Projects ---------------- */
const Projects: React.FC = () => (
  <Section
    id="projects"
    eyebrow="Projects"
    title="What I’m building"
    subtitle="A snapshot of the things I’m shipping and iterating on."
  >
    <div className="grid md:grid-cols-3 gap-6">
      <ProjectCard
        title="SwaraConnects"
        tag="Core Product"
        bullets={[
          "Entry-based groups matched by capability",
          "Doubt rooms + threadable notes",
          "Weekly quizzes and streaks",
          "Clean, distraction-free feed",
        ]}
      />
      <ProjectCard
        title="Shiv Builds SwaraConnects"
        tag="YouTube"
        bullets={["Public building series", "Founder logs", "Learning systems & tools"]}
      />
      <ProjectCard
        title="Study OS"
        tag="Personal System"
        bullets={["Anki + error logs", "Pomodoro + deep-work blocks", "Concept → Practice → Review loops"]}
      />
    </div>
  </Section>
);

const ProjectCard: React.FC<{ title: string; tag: string; bullets: string[] }> = ({
  title,
  tag,
  bullets = [],
}) => (
  <motion.div whileHover={{ y: -6 }} className="relative rounded-2xl border border-border/60 bg-card/60 backdrop-blur p-6">
    <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-fuchsia-500/10 opacity-0 hover:opacity-100 transition" />
    <div className="relative z-10">
      <div className="text-xs uppercase tracking-widest text-neutral-400">{tag}</div>
      <h3 className="mt-1 text-xl font-semibold">{title}</h3>
      <ul className="mt-4 space-y-2 text-sm text-neutral-400">
        {bullets.map((b, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-400" />
            <span>{b}</span>
          </li>
        ))}
      </ul>
    </div>
  </motion.div>
);

/* ---------------- Writing ---------------- */
const Writing: React.FC = () => (
  <Section
    id="writing"
    eyebrow="Writing"
    title="Notes, essays & updates"
    subtitle="Ideas on student ecosystems, AI for learning, and building SwaraConnects in public."
  >
    <div className="grid md:grid-cols-3 gap-6">
      {[
        { t: "Why students need capability-matched groups", d: "Silence in classrooms isn’t lack of talent—it’s lack of environment." },
        { t: "Designing a distraction-free social feed", d: "Cut noise, keep momentum. Anatomy of a learning-first timeline." },
        { t: "Entry quizzes as growth ladders", d: "How level gates create fairness and motivation without elitism." },
      ].map((p, i) => (
        <motion.a key={i} whileHover={{ y: -6 }} href="#" className="block rounded-2xl border border-border/60 bg-card/60 p-6">
          <h3 className="font-semibold">{p.t}</h3>
          <p className="mt-2 text-sm text-neutral-400">{p.d}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm text-cyan-400">
            Read <ArrowRight className="w-4 h-4" />
          </span>
        </motion.a>
      ))}
    </div>
  </Section>
);

/* ---------------- Contact ---------------- */
const Contact: React.FC = () => (
  <Section
    id="contact"
    eyebrow="Contact"
    title="Let’s collaborate"
    subtitle="Open to partnerships, demos for schools/coaching institutes, and creator collabs."
  >
    <div className="grid md:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-border/60 bg-card/60 p-6">
        <h3 className="text-lg font-semibold">Write me a message</h3>
        <form className="mt-4 grid gap-4" onSubmit={(e) => e.preventDefault()}>
          <input className="w-full rounded-lg border border-border/60 bg-background px-4 py-2" placeholder="Your name" />
          <input className="w-full rounded-lg border border-border/60 bg-background px-4 py-2" placeholder="Email or phone" />
          <textarea rows={4} className="w-full rounded-lg border border-border/60 bg-background px-4 py-2" placeholder="Your message" />
          <button className="justify-self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-white bg-gradient-to-r from-cyan-500 to-fuchsia-500">
            Send <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
      <div className="rounded-2xl border border-border/60 bg-card/60 p-6">
        <h3 className="text-lg font-semibold">Find me online</h3>
        <div className="mt-4 grid sm:grid-cols-2 gap-3">
          <a href="mailto:shiv@example.com" className="flex items-center gap-3 p-3 rounded-xl border border-border/60 hover:bg-accent/50">
            <Mail className="w-5 h-5" /> shiv@example.com
          </a>
          <a href="https://github.com/" className="flex items-center gap-3 p-3 rounded-xl border border-border/60 hover:bg-accent/50">
            <Github className="w-5 h-5" /> github.com/shiv
          </a>
          <a href="https://www.linkedin.com/in/shiv-shankar-dev" className="flex items-center gap-3 p-3 rounded-xl border border-border/60 hover:bg-accent/50">
            <Linkedin className="w-5 h-5" /> LinkedIn
          </a>
          <a href="https://youtube.com/" className="flex items-center gap-3 p-3 rounded-xl border border-border/60 hover:bg-accent/50">
            <Youtube className="w-5 h-5" /> YouTube
          </a>
        </div>
      </div>
    </div>
  </Section>
);

/* ---------------- Footer ---------------- */
const Footer: React.FC = () => (
  <footer className="relative py-10 border-t border-border/60 text-sm text-neutral-400">
    <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
      <div>© {new Date().getFullYear()} Shiv Shankar Dev. All rights reserved.</div>
      <div className="flex items-center gap-4">
        <a href="#home" className="hover:text-white">Top</a>
        <a href="#projects" className="hover:text-white">Projects</a>
        <a href="#contact" className="hover:text-white">Contact</a>
      </div>
    </div>
  </footer>
);

/* ---------------- Main ---------------- */
export default function PersonalSite() {
  // harmonize liquid bg colors with theme
  useEffect(() => {
    const root = document.documentElement as HTMLElement;
    const isDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.style.setProperty("--liquid-a", isDark ? "#0ea5e9" : "#22d3ee");
    root.style.setProperty("--liquid-b", isDark ? "#8b5cf6" : "#6366f1");
  }, []);

  return (
    <div className="relative min-h-screen bg-background text-foreground selection:bg-cyan-500/30">
      <GooFilter />
      <Nav />
      <Hero />
      <About />
      <Projects />
      <Writing />
      <Contact />
      <Footer />
    </div>
  );
}
