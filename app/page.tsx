"use client";

import React, { useState, useEffect } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import {
  Menu,
  X as CloseIcon,
  ExternalLink,
  Calendar,
  Users,
  Heart,
  Play,
  ArrowRight,
  X as XIcon,
} from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

// Brand-specific social icons (lucide doesn't ship Twitch/YT/IG in this version)
const YouTubeIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.546 12 3.546 12 3.546s-7.505 0-9.377.504A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const TwitchIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M11.571 4.714h1.715v1.714H11.57V4.714zm4.715 0H18v1.714h-1.714V4.714zM6 0L1.714 4.286v15.428h4.286V24l4.286-4.286h3.428L22.286 12V0H6zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714V11.143z"/>
  </svg>
);

const InstagramIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);

// Types
interface Event {
  id: number;
  title: string;
  date: string;
  time: string;
  type: "awareness" | "charity" | "regular" | "stream";
  description: string;
  tagLabel: string;
}

// Brand data — personal to HyperLethalNova
const socials = [
  {
    name: "YouTube",
    handle: "@HyperLethalNova",
    url: "https://www.youtube.com/@HyperLethalNova",
    Icon: YouTubeIcon,
    color: "#ff0000",
    desc: "Full videos, VODs & series",
  },
  {
    name: "Discord",
    handle: "Join the Squad",
    url: "https://discord.gg/beb6pCY57S",
    Icon: Users,
    color: "#5865f2",
    desc: "Community, pings & early drops",
  },
  {
    name: "Patreon",
    handle: "Support the Mission",
    url: "https://patreon.com/HyperLethalNova",
    Icon: Heart,
    color: "#f96854",
    desc: "Exclusive content & direct support",
  },
  {
    name: "Instagram",
    handle: "@hyperlethalnova",
    url: "https://instagram.com/hyperlethalnova",
    Icon: InstagramIcon,
    color: "#e1306c",
    desc: "Behind the scenes & clips",
  },
  {
    name: "Twitch",
    handle: "hyperlethalnova",
    url: "https://twitch.tv/hyperlethalnova",
    Icon: TwitchIcon,
    color: "#9146ff",
    desc: "Live streams & chat chaos",
  },
  {
    name: "X",
    handle: "@HyperLethalNova",
    url: "https://twitter.com/HyperLethalNova",
    Icon: XIcon,
    color: "#ffffff",
    desc: "Hot takes & stream alerts",
  },
];

const events: Event[] = [
  {
    id: 1,
    title: "PTSD Awareness Stream",
    date: "June 27",
    time: "8:00 PM EST",
    type: "awareness",
    description: "Real talk + high-energy Tarkov. Sharing resources and opening the floor for anyone who needs to be heard. No one fights alone.",
    tagLabel: "AWARENESS",
  },

  {
    id: 2,
    title: "ArmA Operation Night",
    date: "Every Saturday",
    time: "2:00 PM CST",
    type: "regular",
    description: "Community operations featuring HyperWar, Task Force Kaiju events, training, and campaigns.",
    tagLabel: "REGULAR",
  },
  {
    id: 3,
    title: "#MakePTSDExtinct T-Shirt Fundraiser",
    date: "July 12",
    time: "6:00 PM EST",
    type: "charity",
    description: "Raising awareness and support for PTSD, veteran mental health, and related causes through community events and merchandise campaigns.",
    tagLabel: "CHARITY",
  },
  {
    id: 4,
    title: "Military Monday — Live Q&A + Gameplay",
    date: "Every Monday",
    time: "8:30 PM EST",
    type: "stream",
    description: "Veteran-led. Stories from the service, current events breakdown, then we drop into whatever game the squad votes on.",
    tagLabel: "STREAM",
  },
  {
    id: 5,
    title: "NoVetber",
    date: "Full Month of November",
    time: "Daily",
    type: "awareness",
    description: "NoVetber with daily streams and events for veterans and active duty servicemembers",
    tagLabel: "AWARENESS",
  },
  {
    id: 6,
    title: "PTSD Awareness Month",
    date: "Full Month of June",
    time: "Daily",
    type: "awareness",
    description: "PTSD Awareness Month with military streams & more to help raise money, promote awareness, and connect people",
    tagLabel: "AWARENESS",
  },
];

const platforms = [
  { name: "YouTube", url: "https://www.youtube.com/@HyperLethalNova", Icon: YouTubeIcon },
  { name: "Twitch", url: "https://twitch.tv/hyperlethalnova", Icon: TwitchIcon },
];

export default function HyperLethalNovaSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [remindedEvents, setRemindedEvents] = useState<number[]>([]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const { scrollYProgress } = useScroll();

  // Smooth the scroll progress with a spring for glitch-free parallax.
  const smoothScrollYProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // Parallax transforms - reduced on mobile for better performance and to avoid glitchy scrolling.
  // Using transform on separate layers (GPU accelerated via framer-motion).
  const parallaxFactor = isMobile ? 0.4 : 1;
  const heroSplat1Y = useTransform(smoothScrollYProgress, [0, 0.6], [0, 80 * parallaxFactor]);
  const heroSplat2Y = useTransform(smoothScrollYProgress, [0, 0.6], [0, -60 * parallaxFactor]);
  const heroContentY = useTransform(smoothScrollYProgress, [0, 0.35], [0, 20 * parallaxFactor]);
  const missionY = useTransform(smoothScrollYProgress, [0.15, 0.65], [30 * parallaxFactor, -50 * parallaxFactor]);
  const valuesY = useTransform(smoothScrollYProgress, [0.3, 0.75], [15 * parallaxFactor, -30 * parallaxFactor]);
  const projectsY = useTransform(smoothScrollYProgress, [0.5, 0.95], [20 * parallaxFactor, -25 * parallaxFactor]);

  const handleSetReminder = (event: Event) => {
    if (remindedEvents.includes(event.id)) {
      toast.info("Reminder already set for this event.");
      return;
    }
    setRemindedEvents([...remindedEvents, event.id]);
    toast.success(`Reminder set for ${event.title}`, {
      description: `${event.date} at ${event.time} — check Discord for pings.`,
      action: {
        label: "Open Discord",
        onClick: () => window.open("https://discord.gg/beb6pCY57S", "_blank"),
      },
    });
  };

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);

    // Menu is a plain div (closes instantly in terms of layout).
    // Use small timeout + manual calculation for precise "top of section"
    // right under the navbar. This gives exact control instead of relying
    // on scrollIntoView + padding which can overshoot due to section padding.
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        const offset = 80;
        const y = element.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    }, 10);
  };

  const getTagClass = (type: Event["type"]) => {
    if (type === "awareness") return "tag-awareness";
    if (type === "charity") return "tag-charity";
    if (type === "regular") return "tag-regular";
    return "tag-stream";
  };

  return (
    <div className="min-h-screen pt-20 bg-[#0a0a0f] text-white overflow-x-hidden">
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-[#0a0a0f]/95 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex h-20 items-center justify-between">
            {/* Logo */}
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex items-center gap-3 group"
            >
              <div className="relative h-9 w-9">
                <Image
                  src="/HLNovaLogo.png"
                  alt="HyperLethalNova Logo"
                  width={36}
                  height={36}
                  className="rounded object-contain"
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-semibold tracking-[-0.5px] text-base sm:text-lg md:text-xl sm:tracking-[-1px]">HYPERLETHALNOVA</span>
                <span className="text-[10px] text-[var(--text-muted)] -mt-0.5">Games, Guns &amp; Giving Back.</span>
              </div>
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-7 text-sm">
              <button onClick={() => scrollTo("about")} className="nav-link">ABOUT</button>
              <button onClick={() => scrollTo("community")} className="nav-link">COMMUNITY</button>
              <button onClick={() => scrollTo("projects")} className="nav-link">PROJECTS</button>
              <button onClick={() => scrollTo("events")} className="nav-link">EVENTS</button>
              <button onClick={() => scrollTo("connect")} className="nav-link">CONNECT</button>
            </div>

            {/* Desktop CTAs */}
            <div className="hidden md:flex items-center gap-3">
              <a
                href="https://www.youtube.com/@HyperLethalNova"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                WATCH <Play className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://discord.gg/beb6pCY57S"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm px-6 py-2"
              >
                JOIN DISCORD
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 -mr-2 text-white"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <CloseIcon size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu - no Framer Motion / height animation for reliable close + scroll */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0a0a0f] mobile-menu">
            <div className="flex flex-col px-6 py-8 gap-6 text-lg">
              {[
                { label: "About", id: "about" },
                { label: "Community", id: "community" },
                { label: "Projects", id: "projects" },
                { label: "Events & Announcements", id: "events" },
                { label: "Connect", id: "connect" },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollTo(item.id)}
                  className="text-left py-3 active:text-[var(--accent)] w-full text-left"
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
                <a
                  href="https://www.youtube.com/@HyperLethalNova"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary justify-center"
                >
                  WATCH ON YOUTUBE
                </a>
                <a
                  href="https://discord.gg/beb6pCY57S"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary justify-center"
                >
                  JOIN THE DISCORD
                </a>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* HERO — Bold, personal, uses both images */}
      <header className="relative min-h-[100dvh] flex items-center justify-center pt-0 pb-16 border-b border-white/10">
        {/* Background splat accents */}
        <div className="absolute inset-0 tactical-bg" />
        <motion.div style={{ y: heroSplat1Y }} className="absolute -top-10 -right-5 w-[280px] h-[280px] sm:-top-20 sm:-right-10 sm:w-[620px] sm:h-[620px] pointer-events-none select-none">
          <Image
            src="/HLNSplat.png"
            alt=""
            width={820}
            height={820}
            className="splat-1 object-contain w-full h-full opacity-[0.065]"
            aria-hidden
          />
        </motion.div>
        <motion.div style={{ y: heroSplat2Y }} className="absolute -bottom-20 -left-12 w-[260px] h-[260px] sm:-bottom-40 sm:-left-24 sm:w-[520px] sm:h-[520px] pointer-events-none select-none">
          <Image
            src="/HLNSplat.png"
            alt=""
            width={620}
            height={620}
            className="splat-2 object-contain w-full h-full opacity-[0.05]"
            aria-hidden
          />
        </motion.div>

        <motion.div
          style={{ y: heroContentY }}
          className="relative z-10 mx-auto max-w-5xl px-6 text-center"
        >
          <div className="flex justify-center mb-8">
            <div className="relative inline-block">
              <Image
                src="/HLNovaLogo.png"
                alt="HyperLethalNova"
                width={160}
                height={160}
                className="mx-auto drop-shadow-2xl sm:w-[210px] sm:h-[210px]"
                priority
              />
              <div className="absolute -inset-8 bg-[radial-gradient(#b1eb00_0.8px,transparent_1px)] bg-[length:5px_5px] opacity-20 rounded-full" />
            </div>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="inline-block mb-4 rounded-full border border-white/15 bg-white/5 px-4 py-1 text-xs tracking-[3px] text-[var(--text-secondary)]">
              GAMING • CREATING • COMMUNITY
            </div>

            <h1 className="display text-[40px] sm:text-[52px] md:text-[68px] lg:text-[90px] leading-[0.82] font-semibold tracking-[-3px] sm:tracking-[-4px] md:tracking-[-5px] lg:tracking-[-6px] mb-4 whitespace-nowrap">
              HYPERLETHALNOVA
            </h1>

            <p className="text-2xl md:text-3xl tracking-[-1.2px] text-white/90 mb-10">
              Games, Guns &amp; Giving Back.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a
              href="https://www.youtube.com/@HyperLethalNova"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full sm:w-auto text-base px-10"
            >
              WATCH ON YOUTUBE <ArrowRight className="w-4 h-4" />
            </a>
            <button
              onClick={() => scrollTo("events")}
              className="btn-secondary w-full sm:w-auto text-base"
            >
              SEE UPCOMING EVENTS
            </button>
          </div>

          <div className="mt-14 flex justify-center gap-8 text-xs tracking-[2px] text-[var(--text-muted)]">
            <div>EST. 2020  •  USMC VETERAN</div>
            <div>COMMUNITY FIRST</div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <button
          onClick={() => scrollTo("about")}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-[10px] tracking-[2px] text-[var(--text-muted)] hover:text-white transition-colors"
        >
          SCROLL TO BEGIN <ArrowRight className="w-3 h-3 rotate-90" />
        </button>
      </header>

      {/* ABOUT — Personal & direct */}
      <section id="about" className="mx-auto max-w-5xl px-6 pt-20 pb-16">
        <div className="grid md:grid-cols-12 gap-x-12 gap-y-10 items-center">
          <div className="md:col-span-7">
            <div className="uppercase tracking-[3px] text-xs text-[var(--accent)] mb-3">ENTERTAIN. EDUCATE. CREATE. CONNECT.</div>
            <h2 className="section-header tracking-[-2.5px] mb-8">Get Hyper.<br />Stay Lethal.<br />Be Nova.</h2>

            <div className="space-y-5 text-[17px] leading-relaxed text-[var(--text-secondary)] max-w-[46ch]">
              <p>As a Marine Corps veteran, creator, artist, and lifelong gamer, I bring a mix of military experience, technical curiosity, and creative energy to everything I do. From game servers and mod development, to maker projects, livestreams, charity events, and community initiatives, this platform exists to connect good people through shared interests and memorable experiences.</p>
              <p>Whether we're running military operations in ArmA, surviving impossible situations in horror games, exploring new worlds, preserving gaming history, or building community projects, the goal is always the same: have fun, learn something new, and create experiences worth remembering. The Hyper Lethal Corps is a gaming, Military, and creative community built around the idea that entertainment should be more than background noise.</p>
              <p>If you're looking for a place that values humor, creativity, history, teamwork, &amp; genuine community, welcome home.</p>
            </div>
          </div>

          <div className="md:col-span-5 relative">
            <motion.div
              style={{ y: missionY }}
              className="relative bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-9"
            >
              <div className="text-sm uppercase tracking-[2.5px] text-[var(--accent)] mb-2">THE MISSION</div>
              <div className="text-3xl leading-none tracking-[-1.5px] font-semibold mb-6">
                Entertain.<br />Educate.<br />Create.<br />Connect.
              </div>
              <div className="text-[var(--text-secondary)] text-[15px]">
                Every stream, video, event, and project is an opportunity to learn something new, build something meaningful, and connect with good people.
              </div>
            </motion.div>
          </div>
        </div>

        {/* Values row */}
        <motion.div style={{ y: valuesY }} className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "HYPER ENERGY", desc: "Maximum effort. No filler. Every raid, every clip, every conversation counts. Hyper energy is the relentless drive that pushes us further and lifts the squad higher." },
            { label: "LETHAL MESSAGE", desc: "Preserving history, fighting misinformation, and advocating for veterans through education, mental health awareness, and community building." },
            { label: "NOVA CULTURE", desc: "Community members, creators, collaborators, &amp; supporters working together to build great experiences, new ideas &amp; give back to those who have earned it." },
          ].map((v, i) => (
            <div key={i} className="card">
              <div className="font-mono text-xs tracking-[2px] text-[var(--accent)] mb-3">{v.label}</div>
              <div className="text-[15px] text-[var(--text-secondary)]">{v.desc}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* COMMUNITY */}
      <section id="community" className="mx-auto max-w-5xl px-6 py-16">
        <div className="uppercase tracking-[3px] text-xs text-[var(--accent)] mb-2">THE SQUAD</div>
        <h2 className="section-header tracking-[-1.5px] mb-6">Community</h2>
        <div className="mb-8">
          <Image
            src="/HLethalCorps.png"
            alt="Hyper Lethal Corps"
            width={900}
            height={500}
            className="rounded-2xl w-full object-cover shadow-xl"
          />
        </div>
        <div className="max-w-2xl text-[17px] text-[var(--text-secondary)] leading-relaxed mb-8">
          <p>Discord HyperLethal HQ is the central hub for the community, known as the Hyper Lethal Corps. From gaming events and creator collaborations to ArmA operations and Star Citizen adventures, this is where everything comes together.</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <a
            href="https://discord.gg/beb6pCY57S"
            target="_blank"
            rel="noopener noreferrer"
            className="card flex flex-col justify-between hover:border-[var(--accent)]/40 group"
          >
            <div>
              <div className="font-semibold text-xl mb-1 tracking-tight">Join the Discord</div>
              <div className="text-[var(--text-secondary)]">Live pings, squad nights, voice comms, and the best community in gaming.</div>
            </div>
            <div className="mt-6 text-[var(--accent)] flex items-center gap-1 text-sm font-medium group-hover:gap-2 transition-all">
              Enter the server <ArrowRight className="w-4 h-4" />
            </div>
          </a>
          <a
            href="https://patreon.com/HyperLethalNova"
            target="_blank"
            rel="noopener noreferrer"
            className="card flex flex-col justify-between hover:border-[var(--accent)]/40 group"
          >
            <div>
              <div className="font-semibold text-xl mb-1 tracking-tight">Support on Patreon</div>
              <div className="text-[var(--text-secondary)]">Directly back the mission. Get early access, private streams, and help keep the content lethal.</div>
            </div>
            <div className="mt-6 text-[var(--accent)] flex items-center gap-1 text-sm font-medium group-hover:gap-2 transition-all">
              Become a patron <ArrowRight className="w-4 h-4" />
            </div>
          </a>
          <a
            href="https://discord.gg/beb6pCY57S"
            target="_blank"
            rel="noopener noreferrer"
            className="card flex flex-col justify-between hover:border-[var(--accent)]/40 group"
          >
            <div>
              <div className="font-semibold text-xl mb-1 tracking-tight">ArmA Unit: Task Force Kaiju</div>
              <div className="text-[var(--text-secondary)]">Lite Milsim operations, Custom Servers & Mod Development.</div>
            </div>
            <div className="mt-6 text-[var(--accent)] flex items-center gap-1 text-sm font-medium group-hover:gap-2 transition-all">
              Join Events <ArrowRight className="w-4 h-4" />
            </div>
          </a>
          <a
            href="https://robertsspaceindustries.com/en/orgs/HLNCORPS"
            target="_blank"
            rel="noopener noreferrer"
            className="card flex flex-col justify-between hover:border-[var(--accent)]/40 group"
          >
            <div>
              <div className="font-semibold text-xl mb-1 tracking-tight">Star Citizen Org.</div>
              <div className="text-[var(--text-secondary)]">Star Citizen Organizations (Orgs) are player-created groups that collaborate on missions, trading, exploration, combat, and more in the persistent universe.</div>
            </div>
            <div className="mt-6 text-[var(--accent)] flex items-center gap-1 text-sm font-medium group-hover:gap-2 transition-all">
              Join the Org <ArrowRight className="w-4 h-4" />
            </div>
          </a>
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="mx-auto max-w-5xl px-6 py-16 border-t border-white/10">
        <div className="uppercase tracking-[3px] text-xs text-[var(--accent)] mb-2">THE PROJECTS</div>
        <h2 className="section-header tracking-[-1.5px] mb-6">Projects</h2>
        <p className="max-w-2xl text-[17px] leading-relaxed text-[var(--text-secondary)] mb-8">
          These are the core projects and areas of focus that drive everything we do.
        </p>

        <div className="mb-6">
          <Image
            src="/HyperWarBannerNEW.jpg"
            alt="Hyper Lethal War Banner"
            width={1916}
            height={568}
            className="rounded-2xl w-full object-cover shadow-xl max-h-[380px]"
          />
          <p className="text-center text-xs text-[var(--text-muted)] mt-2 tracking-wide">HYPERWAR — ArmA Servers & Community Events</p>
        </div>

        <motion.div style={{ y: projectsY }} className="grid md:grid-cols-2 gap-4">
          {[
            { title: "Content Creation", desc: "Gaming videos, reviews, game preservation, military topics, and more", image: "/HLSetup.png" },
            { title: "Veterans Support", desc: "MakePTSDExtinct, fundraisers, charity streams & community", image: "/HLVetSupport.png" },
            { title: "Game Servers", desc: "Minecraft SMP, ArmA HyperWar Servers, SCUM & more to be announced", image: "/HyperWar.png" },
            { title: "Art & Creativity", desc: "making art, amateur engineering & 3D printing, forging, etc.", image: "/HLArt.png" },
          ].map((p, idx) => (
            <div key={idx} className={`card overflow-hidden ${p.image ? 'p-0' : ''}`}>
              {p.image && (
                <div className="relative h-64 w-full">
                  <Image
                    src={p.image}
                    alt={p.title}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <div className={p.image ? 'p-6' : ''}>
                <div className="font-semibold text-lg tracking-tight mb-2">{p.title}</div>
                <div className="text-[var(--text-secondary)] text-[15px]">{p.desc}</div>
              </div>
            </div>
          ))}
        </motion.div>

        <div className="mt-6 text-sm text-[var(--text-muted)]">
          These projects often intersect with our live events and streams. Check the schedule for updates →
          <button onClick={() => scrollTo("events")} className="text-[var(--accent)] underline-offset-2 hover:underline ml-1">
            Events
          </button>
        </div>
      </section>

      <div className="divider" />

      {/* EVENTS & ANNOUNCEMENTS — The hero section the user asked for */}
      <section id="events" className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <div className="uppercase text-xs tracking-[3.5px] text-[var(--accent)] mb-2">MARK YOUR CALENDARS</div>
            <h2 className="section-header tracking-[-2px]">Events &amp; Announcements</h2>
          </div>
          <p className="max-w-md text-[var(--text-secondary)] md:text-right text-[15px]">
            Regular streams, charity pushes, and real conversations about PTSD and veteran suicide awareness. 
            Show up. Speak up. Game on.
          </p>
        </div>

        {/* Weekly Stream Schedule */}
        <div className="mb-10">
          <h3 className="text-lg font-semibold mb-4 tracking-tight">Weekly Stream Schedule</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3 text-sm">
            {[
              { day: "Monday", event: "Military Monday" },
              { day: "Tuesday", event: "Terror Tuesday" },
              { day: "Wednesday", event: "OPEN" },
              { day: "Thursday", event: "Throwback Thursday" },
              { day: "Friday", event: "Fallout Friday" },
              { day: "Saturday", event: "Events" },
              { day: "Sunday", event: "OPEN" },
            ].map((item, index) => (
              <div key={index} className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-3">
                <div className="font-mono text-xs text-[var(--text-muted)] mb-0.5">{item.day}</div>
                <div className={item.event === "OPEN" ? "text-[var(--text-muted)]" : "font-medium"}>{item.event}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((event, index) => {
            const isReminded = remindedEvents.includes(event.id);
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.03, 0.2) }}
                className="card group flex flex-col h-full"
              >
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div>
                    <div className={getTagClass(event.type)}>{event.tagLabel}</div>
                  </div>
                  <div className="text-right font-mono text-xs text-[var(--text-muted)] leading-tight pt-0.5">
                    {event.date}<br />{event.time}
                  </div>
                </div>

                <h3 className="text-2xl tracking-[-1px] font-semibold leading-tight mb-3 pr-2 group-hover:text-[var(--accent)] transition-colors">
                  {event.title}
                </h3>

                <p className="text-[15px] text-[var(--text-secondary)] flex-1 leading-relaxed">
                  {event.description}
                </p>

                <div className="pt-6 mt-auto flex items-center gap-3">
                  <button
                    onClick={() => handleSetReminder(event)}
                    disabled={isReminded}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition-all active:scale-[0.985] ${
                      isReminded 
                        ? "bg-white/5 text-[var(--text-muted)] cursor-default border border-white/10" 
                        : "bg-white text-black hover:bg-white/90"
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    {isReminded ? "REMINDER SET" : "SET REMINDER"}
                  </button>
                  <a
                    href="https://discord.gg/beb6pCY57S"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center rounded-full border border-white/15 hover:border-white/30 p-3 transition-colors"
                    title="Get notified in Discord"
                  >
                    <Users className="w-4 h-4" />
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            All times Central Standard unless otherwise announced in Discord. Follow on Discord for last-minute changes and private squad nights.
          </p>
        </div>
      </section>

      <div className="divider" />

      {/* WATCH / PLATFORMS */}
      <section id="watch" className="mx-auto max-w-5xl px-6 py-20">
        <div className="text-center mb-10">
          <div className="uppercase tracking-[3px] text-xs text-[var(--accent)] mb-3">CATCH THE CHAOS</div>
          <h2 className="section-header tracking-[-1.5px]">Where to Watch</h2>
          <p className="mt-3 text-[var(--text-secondary)] max-w-md mx-auto">
            Full videos and VODs on YouTube. Live energy and squad comms on Twitch.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {platforms.map((p, idx) => {
            const Icon = p.Icon;
            return (
              <a
                key={idx}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex-1 max-w-sm mx-auto sm:mx-0 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] px-9 py-8 flex items-center gap-5 hover:border-white/20 transition-all"
              >
                <div className="rounded-xl bg-white/5 p-4 group-hover:bg-[var(--accent)]/10 transition-colors">
                  <Icon className="w-8 h-8" />
                </div>
                <div>
                  <div className="font-semibold text-xl tracking-tight">{p.name}</div>
                  <div className="text-sm text-[var(--text-secondary)] flex items-center gap-1">
                    Go live with me <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          <a
            href="https://www.youtube.com/@HyperLethalNova"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-white"
          >
            Browse the full library <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      <div className="divider" />

      {/* CONNECT — Full socials section, very personal/brand heavy */}
      <section id="connect" className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center mb-12">
          <div className="inline-block rounded-full bg-white/5 px-4 py-1 text-xs tracking-[3px] mb-4 border border-white/10">
            THE SQUAD IS EVERYWHERE
          </div>
          <h2 className="section-header tracking-[-1.8px] mb-4">Connect With Nova</h2>
          <p className="max-w-md mx-auto text-[var(--text-secondary)]">
            Pick your portal. Every platform is active and the community is loud in the best way.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-6 items-start">
          <div className="flex-1">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {socials.map((social, index) => {
                const Icon = social.Icon;
                return (
                  <a
                    key={index}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-card group"
                  >
                    <div className="flex items-start justify-between w-full">
                      <div
                        className="rounded-2xl p-3.5 mb-8 transition-colors"
                        style={{ backgroundColor: `${social.color}15`, color: social.color }}
                      >
                        <Icon className="w-7 h-7" />
                      </div>
                      <ExternalLink className="w-4 h-4 text-[var(--text-muted)] group-hover:text-white transition-colors mt-1" />
                    </div>

                    <div>
                      <div className="font-semibold text-2xl tracking-[-1px] mb-1">{social.name}</div>
                      <div className="text-[var(--text-secondary)] font-mono text-sm mb-3">{social.handle}</div>
                      <div className="text-sm text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] transition-colors">
                        {social.desc}
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
          <div className="w-full lg:w-auto lg:flex-shrink-0 mt-4 lg:mt-0">
            <iframe
              src="https://discord.com/widget?id=898969972884242462&theme=dark"
              width={300}
              height={420}
              {...({ allowtransparency: "true" } as any)}
              frameBorder={0}
              sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
              className="w-full max-w-[300px] sm:max-w-[350px] lg:w-[350px] lg:max-w-none lg:h-[500px]"
            ></iframe>
          </div>
        </div>

        {/* Support callout */}
        <div className="mt-8 rounded-3xl border border-white/10 bg-[var(--bg-elevated)] p-9 md:p-12 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1">
            <div className="uppercase tracking-[2px] text-xs text-[var(--nova)] mb-2">SUPPORT THE MISSION DIRECTLY</div>
            <div className="text-3xl tracking-[-1px] font-semibold mb-2">Patreon support powers the mission and keeps the content coming.</div>
            <p className="text-[var(--text-secondary)]">Support the mission directly while helping grow community projects, events, content, &amp; charitable initiatives. Also, get exclusive perks to be announced!</p>
          </div>
          <a
            href="https://patreon.com/HyperLethalNova"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary shrink-0 px-9"
          >
            BECOME A PATRON <Heart className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* Final CTA banner */}
      <div className="border-y border-white/10 bg-[#111114]">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center">
          <div className="mx-auto max-w-lg">
            <p className="text-4xl tracking-[-1.5px] font-semibold mb-3">Ready to squad up?</p>
            <p className="text-[var(--text-secondary)] mb-8">The door’s open. Jump in the Discord, drop a sub, or just say what’s up.</p>
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="https://discord.gg/beb6pCY57S" target="_blank" rel="noopener noreferrer" className="btn-primary">
                JOIN THE DISCORD
              </a>
              <a href="https://www.youtube.com/@HyperLethalNova" target="_blank" rel="noopener noreferrer" className="btn-secondary">
                START WATCHING
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER — tight, personal */}
      <footer className="border-t border-white/10 py-10">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-y-4 text-sm text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <Image src="/HLNovaLogo.png" alt="" width={20} height={20} className="opacity-70" />
            <span>© {new Date().getFullYear()} HyperLethalNova. All rights lethal.</span>
          </div>
          
          <div className="flex items-center gap-x-6">
            <span className="hidden sm:inline">No one fights alone.</span>
            <a href="https://patreon.com/HyperLethalNova" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Patreon</a>
            <a href="https://discord.gg/beb6pCY57S" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Discord</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
