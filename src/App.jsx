import { useState, useEffect, useRef, useCallback } from "react";
import ProjectPage from "./ProjectPage";
import Icon from "./Icon";

// ─────────────────────────────────────────────────────────────────────────────
// FONTS + THEME TOKENS  (colours are CSS vars → light/dark just swaps them)
// ─────────────────────────────────────────────────────────────────────────────
const HEAD = "'IBM Plex Sans', 'Helvetica Neue', sans-serif";
const BODY = "'Hanken Grotesk', 'Helvetica Neue', sans-serif";
const MONO = "'Space Mono', ui-monospace, monospace"; // labels, codes, figures: the signature voice

const BG        = "var(--bg)";
const INK       = "var(--ink)";
const SECOND    = "rgb(var(--ink-rgb) / 0.84)";
const MUTED     = "rgb(var(--ink-rgb) / 0.72)"; // ~6.5:1 on the paper and ink surfaces
const BORDER    = "rgb(var(--ink-rgb) / 0.1)";
const PAPER     = "var(--paper)";
const PANEL     = "var(--panel)";
const PANEL_INK = "#e8e4de";
const PANEL_MUTED = "rgba(232,228,222,0.72)";
const PANEL_LINE  = "rgba(232,228,222,0.12)";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
// sentence-case mono label, 12px
const LBL = { fontFamily: MONO, fontSize: 12, lineHeight: "16px", letterSpacing: 0, textTransform: "none", fontWeight: 400, color: MUTED };
// one entrance for the hero: short fade and 8px rise, staggered 50ms
const enter = (ready, d = 0) => ({
  opacity: ready ? 1 : 0, transform: ready ? "translateY(0)" : "translateY(8px)",
  transition: `opacity .4s ${EASE} ${d}s, transform .4s ${EASE} ${d}s`,
});

// ─────────────────────────────────────────────────────────────────────────────
// PROJECTS  (9 live projects)
// ─────────────────────────────────────────────────────────────────────────────
const PROJECTS = [
  { id:"01", code:"PSA-0126", title:"Social Media & Ads",      cat:"Social Media",   year:"2026", color:"#e8c4d4",
    url:"https://madebykara.com/30-commerical-social-media-posts-ads",
    img:"/images/social%20media%20creatives/Thumbnail%20Website.jpg",
    desc:"30+ commercial posts and paid ads across multiple brands. Scroll stopping visuals built for conversion and engagement." },
  { id:"02", code:"PPL-0925", title:"Parallels Logo",           cat:"Logo Design",    year:"2025", color:"#c4cce8",
    url:"https://madebykara.com/parallels-logo-variations",
    img:"/images/parallels/thumbnail-colour-palette.webp",
    desc:"Full suite of logo variations for Parallels. A mark that works across every scale, surface, and context." },
  { id:"03", code:"PCC-0725", title:"CoinCooker Identity",      cat:"Logo Design",    year:"2025", color:"#e8d4a0",
    url:"https://madebykara.com/coincooker-brand-logo",
    img:"/images/coincooker/coincooker-logo-thumbnail.png",
    desc:"Brand mark for a crypto launchpad, bridging financial authority with digital native edge for the BRC2.0 ecosystem." },
  { id:"04", code:"PBC-0525", title:"Brand Craft Profile",      cat:"Brand Identity", year:"2025", color:"#2a2a2a",
    url:"https://madebykara.com/brand-craft-company-profile",
    img:"/images/brand-craft/front.webp",
    desc:"Company profile design for Brand Craft. A complete document system, from cover to case study layout." },
  { id:"05", code:"PKA-1024", title:"KARA Personal Identity",   cat:"Brand Identity", year:"2024", color:"#1a1830",
    url:"https://madebykara.com/kara-personal-identity",
    img:"/images/kara/Thumbnail%20extended.png",
    desc:"My own personal brand, KARA. Built around the idea of visual deliverance: being the audience before being the designer." },
  { id:"06", code:"PGS-0424", title:"Greenstone Rebrand",       cat:"Rebranding",     year:"2024", color:"#b0c8b8",
    url:"https://madebykara.com/greenstone-rebranded-logo-concept",
    img:"/images/greenstone/Thumbnail-100.jpg",
    desc:"Conceptual rebrand for Greenstone. Preserving equity while modernising the mark for a new market position." },
  { id:"07", code:"PSC-0324", title:"Stygian Crypt Vol. 1",     cat:"Art Direction",  year:"2024", color:"#1a0a2e",
    url:"https://madebykara.com/the-stygian-crypt-vol-1-artwork-showcase",
    img:"/images/stygian-crypt/Mockup%201.jpg",
    desc:"Art direction for Stygian Crypt Vol. 1, a dark fantasy visual system exploring mythology through editorial design." },
  { id:"08", code:"PAR-0323", title:"Analog The Room Rebrand",  cat:"Rebranding",     year:"2023", color:"#c0b8d4",
    url:"https://madebykara.com/analog-the-room-rebranding-student-project",
    img:"/images/analog-the-room/ATR%20Behance%20Post.jpg",
    desc:"Rebrand for Analog The Room, a hospitality venue. Retained the analogue soul while carving a sharper visual identity." },
  { id:"09", code:"PME-0525", title:"Maison Etherique",         cat:"Brand Identity", year:"2025", color:"#c9b79c",
    url:"https://madebykara.com",
    img:"/images/maison%20etherique/Home-Blessing-Kit-Dubai-Maison-Etherique.webp",
    desc:"Brand identity and packaging for Maison Etherique, a Dubai incense and ritual house. Sacred materials translated into a calm, modern luxury system." },
  { id:"10", code:"PTB-0126", title:"Tabby UI Redesign",        cat:"UI/UX Design",   year:"2026", color:"#bfe3d8",
    url:"https://madebykara.com",
    img:"/images/tabby%20ui%20redesign/06-mockup-screen.png",
    desc:"A concept redesign of the Tabby app. Rethinking the buy now pay later flow with a cleaner visual system, clearer hierarchy and a calmer interface." },
];
const TOTAL = PROJECTS.length;

// ─────────────────────────────────────────────────────────────────────────────
// CURSOR LABEL — normal OS cursor; a pill beside it names the destination
// ─────────────────────────────────────────────────────────────────────────────
function CursorLabel() {
  const boxRef = useRef(null);
  const pos = useRef({ x: -200, y: -200 });
  const tgt = useRef({ x: -200, y: -200 });
  const label = useRef("");

  useEffect(() => {
    const mv = e => { tgt.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener("mousemove", mv);
    const enter = e => { label.current = e.currentTarget.dataset.label || ""; };
    const leave = () => { label.current = ""; };
    const attach = () => {
      document.querySelectorAll("[data-label]").forEach(el => {
        el.removeEventListener("mouseenter", enter);
        el.removeEventListener("mouseleave", leave);
        el.addEventListener("mouseenter", enter);
        el.addEventListener("mouseleave", leave);
      });
    };
    attach();
    const mo = new MutationObserver(attach);
    mo.observe(document.body, { childList: true, subtree: true });
    let raf;
    const loop = () => {
      pos.current.x += (tgt.current.x - pos.current.x) * 0.22;
      pos.current.y += (tgt.current.y - pos.current.y) * 0.22;
      const box = boxRef.current;
      if (box) {
        const show = !!label.current;
        box.style.transform = `translate(${pos.current.x + 18}px, ${pos.current.y + 16}px)`;
        box.style.opacity = show ? "1" : "0";
        box.style.scale = show ? "1" : "0.7";
        if (show && box.textContent !== label.current) box.textContent = label.current;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener("mousemove", mv); cancelAnimationFrame(raf); mo.disconnect(); };
  }, []);

  return (
    <div ref={boxRef} aria-hidden style={{
      position: "fixed", top: 0, left: 0, zIndex: 100000, pointerEvents: "none",
      background: INK, color: "var(--bg)", fontFamily: MONO, fontSize: 12, lineHeight: "16px", letterSpacing: 0,
      fontWeight: 400, padding: "8px 12px", borderRadius: 8,
      whiteSpace: "nowrap", opacity: 0, transformOrigin: "top left", willChange: "transform, opacity",
      transition: `opacity .16s ${EASE}, scale .16s ${EASE}`,
    }} />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NAV — hidden at the top, drops down once you scroll
// ─────────────────────────────────────────────────────────────────────────────
function Nav({ page, onNav, isDark, onToggleTheme }) {
  const links = [["Home", "home"], ["Work", "work"], ["About", "about"], ["Contact", "contact"]];
  return (
    <header style={{
      position: "fixed", top: 0, left: 0, right: 0, height: 56, zIndex: 9000,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 28px", borderBottom: `1px solid ${BORDER}`,
      background: "rgb(var(--bg-rgb) / 0.82)", backdropFilter: "blur(12px)",
    }}>
      <button onClick={() => onNav("home")} data-label="Home"
        style={{ display: "flex", alignItems: "center", background: "none", border: "none", cursor: "pointer", padding: 0 }}>
        <img src={isDark ? "/images/logo/kara-white-logo.svg" : "/images/logo/kara-black-logo.svg"} alt="KARA" style={{ height: 15, display: "block" }} />
      </button>
      <nav style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {links.map(([l, p]) => {
          const on = page === p;
          return (
            <button key={p} onClick={() => onNav(p)} data-label={`Go to ${l}`}
              style={{ ...LBL, color: INK, background: "none", border: "none", cursor: "pointer", padding: "4px 0",
                opacity: on ? 1 : 0.6, borderBottom: on ? `1px solid ${INK}` : "1px solid transparent", transition: `opacity .16s ${EASE}, border-color .16s ${EASE}` }}
              onMouseEnter={e => { if (!on) e.currentTarget.style.opacity = "0.9"; }}
              onMouseLeave={e => { if (!on) e.currentTarget.style.opacity = "0.6"; }}>
              {l}
            </button>
          );
        })}
        <ThemeDot isDark={isDark} onClick={onToggleTheme} />
      </nav>
    </header>
  );
}

function ThemeDot({ isDark, onClick }) {
  return (
    <button onClick={onClick} data-label={isDark ? "Light mode" : "Dark mode"} aria-label="Toggle theme"
      style={{ width: 32, height: 32, borderRadius: "50%", border: `1px solid ${BORDER}`, background: "none",
        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}>
      <span style={{ width: 12, height: 12, borderRadius: "50%",
        background: isDark ? "#e8e4de" : "#14140f",
        boxShadow: isDark ? "inset -4px -2px 0 0 rgba(0,0,0,0)" : "inset -4px -3px 0 0 var(--paper)" }} />
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HERO — big logo left, text right (2 columns)
// ─────────────────────────────────────────────────────────────────────────────
function Hero({ ready, isDark }) {
  const Clip = ({ children, delay }) => (
    <span style={{ display: "block", overflow: "hidden" }}>
      <span style={{
        display: "block", fontFamily: HEAD, fontWeight: 600,
        fontSize: "clamp(32px,4.4vw,78px)", lineHeight: 1.02, letterSpacing: "-.03em", color: INK,
        transform: ready ? "translateY(0)" : "translateY(110%)",
        transition: `transform .5s ${EASE} ${delay}s`,
      }}>{children}</span>
    </span>
  );
  return (
    <section id="top" className="hero" style={{
      height: "calc(100vh - 56px)", minHeight: 600, background: "transparent", position: "relative",
      display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "100%", gap: 40,
      padding: "0 28px", borderBottom: `1px solid ${BORDER}`,
    }}>
      {/* LEFT — big logo, top aligned */}
      <div className="hero-left" style={{ display: "flex", alignItems: "flex-start", paddingTop: 96 }}>
        <img className="hero-logo" src={isDark ? "/images/logo/kara-white-logo.svg" : "/images/logo/kara-black-logo.svg"} alt="KARA"
          style={{ width: "min(48vw, 700px)", display: "block", ...enter(ready, 0) }} />
      </div>

      {/* RIGHT — text column */}
      <div className="hero-right" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", paddingTop: 96, paddingBottom: 48 }}>
        <p style={{ fontFamily: BODY, fontSize: 16, lineHeight: 1.5, color: SECOND, maxWidth: 400, ...enter(ready, 0.05) }}>
          Some say a logo is enough. KARA is a brand studio that believes the audience comes first, always.
        </p>
        <div>
          <div style={{ marginBottom: 32 }}>
            <Clip delay={0.1}>Be the audience.</Clip>
            <Clip delay={0.15}>Build the brand.</Clip>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 20, ...enter(ready, 0.2) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#3a7d44", display: "block" }} />
              <span style={{ ...LBL, color: INK }}>Available for work</span>
            </div>
            <p style={{ ...LBL, lineHeight: "20px", maxWidth: 264 }}>
              Building brands that say something across FMCG, lifestyle, hospitality and tech.
            </p>
          </div>
        </div>
      </div>

      <div className="hero-lbl-l" style={{ ...LBL, position: "absolute", top: 32, left: 28, ...enter(ready, 0.1) }}>
        Brand &amp; Creative Designer · Dubai
      </div>
      <div className="hero-lbl-r" style={{ ...LBL, position: "absolute", top: 32, right: 28, fontVariantNumeric: "tabular-nums", ...enter(ready, 0.1) }}>
        {TOTAL} selected projects
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION HEADER — shared 2-column (label left, heading + copy right)
// ─────────────────────────────────────────────────────────────────────────────
function SectionHead({ label, heading, copy }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, alignItems: "start", marginBottom: 56 }}>
      <div style={LBL}>{label}</div>
      <div>
        <h2 style={{ fontFamily: HEAD, fontWeight: 500, fontSize: "clamp(26px,3.4vw,46px)", lineHeight: 1.05, letterSpacing: "-.02em", color: INK, marginBottom: copy ? 16 : 0 }}>
          {heading}
        </h2>
        {copy && <p style={{ fontFamily: BODY, fontSize: 15, lineHeight: 1.6, color: SECOND, maxWidth: 464 }}>{copy}</p>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// WORK — folder stack
// ─────────────────────────────────────────────────────────────────────────────
// click-and-drag horizontal strip (with momentum). vertical page scroll is untouched,
// so you can just keep scrolling down to leave — or use the down arrow on the right.
function WorkSection({ onOpen }) {
  const scrollerRef = useRef(null);
  const moved = useRef(false);
  const momRaf = useRef(0);

  const onDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const el = scrollerRef.current;
    cancelAnimationFrame(momRaf.current);
    moved.current = false;
    let lastX = e.clientX; const startX = e.clientX;
    let vx = 0, lastT = performance.now();
    el.style.cursor = "grabbing";
    const mv = (ev) => {
      const now = performance.now();
      const dx = ev.clientX - lastX;
      el.scrollLeft -= dx;
      vx = dx; lastX = ev.clientX; lastT = now;
      if (Math.abs(ev.clientX - startX) > 5) moved.current = true;
    };
    const up = () => {
      el.style.cursor = "grab";
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      let v = vx;
      const decay = () => {
        if (Math.abs(v) < 0.4) return;
        el.scrollLeft -= v; v *= 0.9;
        momRaf.current = requestAnimationFrame(decay);
      };
      if (moved.current) momRaf.current = requestAnimationFrame(decay);
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
  };

  const nudge = (dir) => {
    const el = scrollerRef.current;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 600), behavior: "smooth" });
  };

  const leaveSection = () => {
    const sec = document.getElementById("work");
    const next = sec && sec.nextElementSibling;
    (next || sec).scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="work" style={{ padding: "80px 0 40px", background: "transparent" }}>
      <div style={{ padding: "0 28px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20, flexWrap: "wrap" }}>
        <SectionHead label="(01) Selected work" heading={`${TOTAL} projects, built to last`}
          copy="Drag to browse, click to open" />
        <div style={{ display: "flex", gap: 8, paddingBottom: 4 }}>
          <button className="btn-ic" onClick={() => nudge(-1)} data-label="Scroll left" aria-label="Scroll left" style={arrowBtn}><Icon name="left" /></button>
          <button className="btn-ic" onClick={() => nudge(1)} data-label="Scroll right" aria-label="Scroll right" style={arrowBtn}><Icon name="right" /></button>
        </div>
      </div>
      <div style={{ position: "relative" }}>
        <div ref={scrollerRef} onPointerDown={onDown}
          style={{ display: "flex", gap: "clamp(16px,2.4vw,40px)", overflowX: "auto", padding: "0 28px 8px",
            cursor: "grab", scrollbarWidth: "none", msOverflowStyle: "none", userSelect: "none",
            WebkitOverflowScrolling: "touch" }}>
          {PROJECTS.map((p, i) => (
            <WorkPanel key={p.id} project={p} onOpen={() => { if (!moved.current) onOpen(i); }} />
          ))}
        </div>
        <button className="btn-ic" onClick={leaveSection} data-label="Skip to next section" aria-label="Skip to next section"
          style={{ position: "absolute", right: 24, top: "50%", transform: "translateY(-50%)", zIndex: 5,
            width: 48, height: 48, borderRadius: "50%", border: `1px solid ${BORDER}`, background: BG, color: INK,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(0,0,0,0.06)" }}><Icon name="down" /></button>
      </div>
    </section>
  );
}

const arrowBtn = {
  width: 40, height: 40, borderRadius: "50%", border: `1px solid ${BORDER}`, background: "transparent",
  color: INK, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
};

function WorkPanel({ project, onOpen }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onOpen} data-label={`View · ${project.title}`}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ flexShrink: 0, width: "clamp(320px,44vw,600px)", cursor: "pointer" }}>
      <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", overflow: "hidden", borderRadius: 12, background: project.color,
        boxShadow: hov ? `0 0 0 2px ${INK}` : "0 0 0 2px transparent", transition: `box-shadow .16s ${EASE}` }}>
        <img src={project.img} alt={project.title} loading="lazy" draggable={false}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block",
            pointerEvents: "none", WebkitUserDrag: "none" }} />
        <div style={{ ...LBL, position: "absolute", top: 12, left: 12, background: BG, color: INK, padding: "4px 8px", borderRadius: 6 }}>{project.id}</div>
        <div style={{ ...LBL, position: "absolute", top: 12, right: 12, background: BG, color: INK, padding: "4px 8px", borderRadius: 6,
          display: "flex", alignItems: "center", gap: 4, opacity: hov ? 1 : 0, transition: `opacity .16s ${EASE}` }}>Open<Icon name="upright" size={14} /></div>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16, marginTop: 16 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ ...LBL, marginBottom: 4 }}>{project.code}</div>
          <div style={{ fontFamily: HEAD, fontWeight: 500, fontSize: "clamp(17px,1.5vw,22px)", color: INK, letterSpacing: "-.01em",
            borderBottom: hov ? `1px solid ${INK}` : "1px solid transparent", transition: `border-color .16s ${EASE}`, display: "inline-block" }}>{project.title}</div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ ...LBL, marginBottom: 4 }}>{project.cat}</div>
          <div style={{ ...LBL, color: INK, fontVariantNumeric: "tabular-nums" }}>{project.year}</div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CAPABILITIES — interactive flow field (vector lines swirl around the cursor)
// ─────────────────────────────────────────────────────────────────────────────
// tools I work with — draggable chips that collide and bounce
const TOOLS = [
  { name: "Figma",        mono: "Fi", bg: "#2C2C2C", fg: "#fff" },
  { name: "Photoshop",    mono: "Ps", bg: "#001E36", fg: "#31A8FF" },
  { name: "Illustrator",  mono: "Ai", bg: "#330000", fg: "#FF9A00" },
  { name: "After Effects",mono: "Ae", bg: "#00005B", fg: "#D6A0FF" },
  { name: "Blender",      mono: "Bl", bg: "#EA7600", fg: "#fff" },
  { name: "Cursor",       mono: "Cu", bg: "#111111", fg: "#fff" },
  { name: "Claude",       mono: "✳",  bg: "#D97757", fg: "#fff" },
  { name: "GitHub",       mono: "Gh", bg: "#181717", fg: "#fff" },
  { name: "Vercel",       mono: "▲",  bg: "#000000", fg: "#fff" },
  { name: "Midjourney",   mono: "Mj", bg: "#1B1B1B", fg: "#fff" },
  { name: "Notion",       mono: "N",  bg: "#ffffff", fg: "#111" },
  { name: "Framer",       mono: "Fr", bg: "#0055FF", fg: "#fff" },
];

function ToolsPlayground({ isDark }) {
  const wrapRef = useRef(null);
  const lineRef = useRef(null);
  const chipRefs = useRef([]);
  const bodies = useRef([]);
  const R = 40;

  useEffect(() => {
    const wrap = wrapRef.current, canvas = lineRef.current, ctx = canvas.getContext("2d");
    let W = wrap.clientWidth, H = wrap.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2), raf;
    const setup = () => {
      W = wrap.clientWidth; H = wrap.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setup();
    bodies.current = TOOLS.map(() => ({
      x: R + Math.random() * (W - 2 * R), y: R + Math.random() * (H - 2 * R),
      vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, drag: false,
    }));
    const resize = () => setup();
    window.addEventListener("resize", resize);

    const step = () => {
      const b = bodies.current;
      for (const p of b) {
        if (!p.drag) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < R) { p.x = R; p.vx = Math.abs(p.vx) * 0.92; }
          if (p.x > W - R) { p.x = W - R; p.vx = -Math.abs(p.vx) * 0.92; }
          if (p.y < R) { p.y = R; p.vy = Math.abs(p.vy) * 0.92; }
          if (p.y > H - R) { p.y = H - R; p.vy = -Math.abs(p.vy) * 0.92; }
          p.vx *= 0.994; p.vy *= 0.994;
        }
      }
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
        const a = b[i], c = b[j]; const dx = c.x - a.x, dy = c.y - a.y; const d = Math.hypot(dx, dy) || 0.001; const min = 2 * R;
        if (d < min) {
          const nx = dx / d, ny = dy / d, ov = (min - d) / 2;
          if (!a.drag) { a.x -= nx * ov; a.y -= ny * ov; }
          if (!c.drag) { c.x += nx * ov; c.y += ny * ov; }
          const av = a.vx * nx + a.vy * ny, cv = c.vx * nx + c.vy * ny, diff = cv - av;
          if (!a.drag) { a.vx += nx * diff; a.vy += ny * diff; }
          if (!c.drag) { c.vx -= nx * diff; c.vy -= ny * diff; }
        }
      }
      // dashed connectors between nearby chips
      const inkRGB = isDark ? "240,239,233" : "20,20,15";
      ctx.clearRect(0, 0, W, H); ctx.setLineDash([2, 5]); ctx.lineWidth = 1;
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
        const dd = Math.hypot(b[j].x - b[i].x, b[j].y - b[i].y);
        if (dd < 240) { ctx.strokeStyle = `rgba(${inkRGB},${0.18 * (1 - dd / 240)})`; ctx.beginPath(); ctx.moveTo(b[i].x, b[i].y); ctx.lineTo(b[j].x, b[j].y); ctx.stroke(); }
      }
      for (let i = 0; i < b.length; i++) { const el = chipRefs.current[i]; if (el) el.style.transform = `translate(${b[i].x}px,${b[i].y}px) translate(-50%,-50%)`; }
      raf = requestAnimationFrame(step);
    };
    step();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [isDark]);

  const onDown = (i) => (e) => {
    e.preventDefault();
    const rect = wrapRef.current.getBoundingClientRect();
    const p = bodies.current[i]; p.drag = true; p.vx = 0; p.vy = 0;
    let lx = e.clientX, ly = e.clientY;
    const mv = ev => {
      p.vx = ev.clientX - lx; p.vy = ev.clientY - ly; lx = ev.clientX; ly = ev.clientY;
      p.x = Math.max(R, Math.min(rect.width - R, ev.clientX - rect.left));
      p.y = Math.max(R, Math.min(rect.height - R, ev.clientY - rect.top));
    };
    const up = () => { p.drag = false; window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };

  return (
    <div ref={wrapRef} style={{ position: "relative", width: "100%", height: "min(70vh, 560px)", touchAction: "none", overflow: "hidden" }}>
      <canvas ref={lineRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }} />
      {TOOLS.map((t, i) => (
        <div key={t.name} ref={el => chipRefs.current[i] = el} onPointerDown={onDown(i)} data-label={t.name}
          style={{ position: "absolute", left: 0, top: 0, width: 84, display: "flex", flexDirection: "column", alignItems: "center", gap: 9,
            cursor: "grab", userSelect: "none", willChange: "transform", zIndex: 1 }}>
          <div style={{ width: 2 * R, height: 2 * R, borderRadius: 16, background: t.bg, display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: HEAD, fontWeight: 600, fontSize: 24, color: t.fg, boxShadow: "0 8px 24px rgba(0,0,0,0.06)", border: t.bg === "#ffffff" ? `1px solid ${BORDER}` : "none" }}>
            {t.mono}
          </div>
          <span style={{ ...LBL, color: INK, whiteSpace: "nowrap" }}>{t.name}</span>
        </div>
      ))}
    </div>
  );
}

function FlowField({ isDark }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, dpr = 1, raf, t = 0;
    const mouse = { x: -999, y: -999, tx: -999, ty: -999 };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    const onMove = e => { const r = canvas.getBoundingClientRect(); mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top; };
    window.addEventListener("mousemove", onMove);

    const inkRGB = isDark ? "240,239,233" : "20,20,15";
    const step = 30, R = 190;
    const draw = () => {
      t += 0.01;
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = "round";
      for (let y = step / 2; y < H; y += step) {
        for (let x = step / 2; x < W; x += step) {
          // flowing base angle (evolves with time)
          let a = Math.sin(x * 0.008 + t * 0.5) + Math.cos(y * 0.009 - t * 0.4) + Math.sin((x + y) * 0.006 + t * 0.25);
          const dx = x - mouse.x, dy = y - mouse.y, dist = Math.hypot(dx, dy);
          let hl = 0;
          if (dist < R) {
            const inf = (1 - dist / R);
            const swirl = Math.atan2(dy, dx) + Math.PI / 2;   // tangential = vortex
            a = a * (1 - inf) + swirl * inf * 1.7;
            hl = inf;
          }
          const len = 12 * (0.7 + 0.4 * Math.sin(x * 0.02 + y * 0.02 + t)) + hl * 12;
          const ca = Math.cos(a) * len / 2, sa = Math.sin(a) * len / 2;
          ctx.strokeStyle = `rgba(${inkRGB},${0.11 + hl * 0.55})`;
          ctx.lineWidth = 1 + hl * 0.8;
          ctx.beginPath();
          ctx.moveTo(x - ca, y - sa);
          ctx.lineTo(x + ca, y + sa);
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("mousemove", onMove); };
  }, [isDark]);
  return <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />;
}

// interactive flow field of lines that swirl around the cursor
const DISCIPLINES = [
  { t: "UX & Product Design",       x: 0.22, y: 0.30 },
  { t: "Brand Direction",           x: 0.72, y: 0.24 },
  { t: "Social Campaign Creatives", x: 0.50, y: 0.72 },
];

function Capabilities({ isDark }) {
  return (
    <section id="capabilities" style={{ background: "transparent", padding: "80px 28px 64px", borderTop: `1px solid ${BORDER}` }}>
      <SectionHead label="(02) What I do"
        heading="Everything connects to one system"
        copy="Product, brand and social all pull toward one centre. Sweep your cursor through the field to stir it." />
      <div style={{ position: "relative", width: "100%", height: "min(66vh, 600px)" }}>
        <FlowField isDark={isDark} />
        {DISCIPLINES.map((d) => (
          <div key={d.t} style={{ position: "absolute", left: `${d.x * 100}%`, top: `${d.y * 100}%`, transform: "translate(-50%,-50%)",
            display: "flex", alignItems: "center", gap: 8, pointerEvents: "none" }}>
            <span style={{ width: 8, height: 8, background: INK, display: "block" }} />
            <span style={{ fontFamily: HEAD, fontWeight: 500, fontSize: "clamp(15px,1.5vw,22px)", color: INK, letterSpacing: "-.01em", whiteSpace: "nowrap" }}>{d.t}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ToolsSection({ isDark }) {
  return (
    <section id="tools" style={{ background: "transparent", padding: "80px 28px 96px", borderTop: `1px solid ${BORDER}` }}>
      <SectionHead label="(03) Tools"
        heading="The stack I build with every day"
        copy="Design, code and AI in one workflow. Grab a tool and toss it around. They bounce off each other." />
      <ToolsPlayground isDark={isDark} />
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ABOUT
// ─────────────────────────────────────────────────────────────────────────────
function About() {
  // only facts the page itself states: ten projects, four named industries, the degree
  const stats = [[String(TOTAL), "Projects"], ["4", "Industries"], ["BA", "MDX Dubai"]];
  const tags = ["Brand identity", "Art direction", "Logo design", "Social media", "Rebranding", "Strategy"];
  return (
    <section id="about" style={{ background: "transparent", padding: "96px 28px", borderTop: `1px solid ${BORDER}` }}>
      <SectionHead label="(04) About" heading="I design brands that say something, not just look the part" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
        <div />
        <div>
          <p style={{ fontFamily: BODY, fontSize: 15, lineHeight: 1.7, color: SECOND, marginBottom: 16 }}>
            I'm Karan Sandhu, a freelance brand and creative designer operating out of Dubai. My work spans FMCG, lifestyle, hospitality, and tech.
          </p>
          <p style={{ fontFamily: BODY, fontSize: 15, lineHeight: 1.7, color: SECOND, marginBottom: 32 }}>
            My philosophy: be the audience first, then build the visual language they respond to. No templates, no filler. Work that endures.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1, background: BORDER, marginBottom: 32, borderRadius: 12, overflow: "hidden" }}>
            {stats.map(([n, l]) => (
              <div key={l} style={{ background: BG, padding: "20px 16px" }}>
                <div style={{ fontFamily: HEAD, fontWeight: 500, fontSize: 32, color: INK, lineHeight: 1, letterSpacing: "-.02em", fontVariantNumeric: "tabular-nums" }}>{n}</div>
                <div style={{ ...LBL, marginTop: 8 }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px" }}>
            {tags.map(tg => <span key={tg} style={LBL}>{tg}</span>)}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CONTACT / FOOTER — 2 columns + big logo bottom right (always dark panel)
// ─────────────────────────────────────────────────────────────────────────────
function ContactFooter({ onNav }) {
  const [toast, setToast] = useState(false);
  const copyEmail = () => {
    const email = "hello@madebykara.com";
    try {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(email).catch(() => {});
      else {
        const ta = document.createElement("textarea");
        ta.value = email; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
      }
    } catch (e) { /* still confirm */ }
    setToast(true); setTimeout(() => setToast(false), 1800);
  };
  const NAV = [["Home", "home"], ["Work", "work"], ["About", "about"]];
  const lblOnDark = { ...LBL, color: PANEL_MUTED };
  const colHead = { ...lblOnDark, marginBottom: 24 };

  return (
    <section id="contact" style={{ background: PANEL, color: PANEL_INK, padding: "96px 28px 32px", position: "relative", overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, marginBottom: 96 }}>
        <div style={lblOnDark}>(05) Contact</div>
        <h2 style={{ fontFamily: HEAD, fontWeight: 600, fontSize: "clamp(40px,6vw,92px)", letterSpacing: "-.03em", lineHeight: .98 }}>Let's get to work.</h2>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, paddingBottom: 112 }}>
        <div>
          <div style={colHead}>Navigation</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {NAV.map(([l, p]) => (
              <button key={p} onClick={() => onNav(p)} data-label={`Go to ${l}`}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", maxWidth: 340,
                  padding: "12px 0", background: "none", border: "none", borderBottom: `1px solid ${PANEL_LINE}`, borderRadius: 0, cursor: "pointer", textAlign: "left",
                  fontFamily: HEAD, fontWeight: 500, fontSize: "clamp(20px,2.2vw,28px)", color: PANEL_INK, letterSpacing: "-.01em" }}>
                {l}<span style={{ color: PANEL_MUTED, display: "flex" }}><Icon name="right" /></span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <div style={colHead}>Contact</div>
          <div style={{ fontFamily: BODY, fontSize: 14, color: PANEL_INK, marginBottom: 2 }}>Karan Sandhu</div>
          <div style={{ ...lblOnDark, marginBottom: 12 }}>Brand &amp; Creative Designer · Dubai, UAE</div>
          <button onClick={copyEmail} data-label="Copy email"
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: PANEL_INK,
              fontFamily: HEAD, fontWeight: 500, fontSize: "clamp(20px,2.4vw,32px)", letterSpacing: "-.01em",
              borderBottom: "1px solid rgba(232,228,222,0.25)", paddingBottom: 4 }}>
            hello@madebykara.com
          </button>
        </div>
      </div>
      <img src="/images/logo/kara-white-logo.svg" alt="KARA" aria-hidden
        style={{ display: "block", width: "min(46vw, 620px)", marginLeft: "auto", marginBottom: 32, opacity: 0.92 }} />
      <div style={{ height: 1, background: PANEL_LINE }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 0", flexWrap: "wrap", gap: 12 }}>
        <div style={lblOnDark}>© 2026 Karan Sandhu</div>
        <div style={lblOnDark}>Dubai, UAE</div>
      </div>
      <button className="btn-ic" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} data-label="Back to top" aria-label="Back to top"
        style={{ position: "absolute", right: 28, top: 96, width: 48, height: 48, borderRadius: "50%",
          border: "1px solid rgba(232,228,222,0.2)", background: "none", cursor: "pointer", color: PANEL_INK,
          display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="up" /></button>
      <div style={{ position: "fixed", bottom: 28, left: "50%", transform: `translateX(-50%) translateY(${toast ? 0 : 8}px)`,
        opacity: toast ? 1 : 0, transition: `opacity .2s ${EASE}, transform .2s ${EASE}`, pointerEvents: "none", zIndex: 99999,
        background: "#e8e4de", color: "#14140f", fontFamily: MONO, fontSize: 12, lineHeight: "16px", padding: "12px 20px", borderRadius: 8 }}>
        Email copied
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROUTING + PAGE SHELLS
// ─────────────────────────────────────────────────────────────────────────────
const PAGES = ["home", "work", "about", "contact"];
function usePage() {
  const read = () => { const h = window.location.hash.replace("#", "") || "home"; return PAGES.includes(h) ? h : "home"; };
  const [page, setPage] = useState(read);
  useEffect(() => {
    const on = () => setPage(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const go = (p) => { window.location.hash = p; window.scrollTo(0, 0); };
  return [page, go];
}

function HomePage({ ready, isDark, onOpen, onNav }) {
  return (
    <>
      <Hero ready={ready} isDark={isDark} />
      <WorkSection onOpen={onOpen} />
      <Capabilities isDark={isDark} />
      <ToolsSection isDark={isDark} />
      <About />
      <ContactFooter onNav={onNav} />
    </>
  );
}

function SiteFooter({ onNav }) {
  return (
    <footer style={{ padding: "24px 28px", borderTop: `1px solid ${BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, background: "transparent" }}>
      <span style={LBL}>© 2026 Karan Sandhu · Dubai</span>
      <div style={{ display: "flex", gap: 24 }}>
        {[["Work", "work"], ["About", "about"], ["Contact", "contact"]].map(([l, p]) => (
          <button key={p} onClick={() => onNav(p)} data-label={`Go to ${l}`}
            style={{ ...LBL, background: "none", border: "none", cursor: "pointer" }}>{l}</button>
        ))}
      </div>
    </footer>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BACKGROUND NOISE — the pixel-noise loop that runs behind the whole site
// ─────────────────────────────────────────────────────────────────────────────
function NoiseBackground({ isDark }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const TILES_ACROSS = 2.3; // ~2–2.5 tiles across the viewport, matching the old site's repeat scale

  useEffect(() => {
    const canvas = canvasRef.current, video = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext("2d");
    const off = document.createElement("canvas");
    const offCtx = off.getContext("2d");
    let raf, dpr = 1, tw = 0, th = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      const tileCss = window.innerWidth / TILES_ACROSS; // tile scales with the viewport
      tw = Math.max(1, Math.round(tileCss * dpr));
      th = Math.max(1, Math.round(tileCss * 0.5625 * dpr)); // 16:9 tile
      off.width = tw; off.height = th;
    };
    resize();
    window.addEventListener("resize", resize);

    let last = -1;
    const draw = () => {
      // only repaint when the video actually advanced a frame (25fps), not every 60Hz tick
      if (video.readyState >= 2 && video.currentTime !== last && !document.hidden) {
        last = video.currentTime;
        offCtx.drawImage(video, 0, 0, tw, th);           // shrink full frame into one crisp tile
        const pattern = ctx.createPattern(off, "repeat"); // repeat it across the viewport
        if (pattern) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = pattern;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }
      raf = requestAnimationFrame(draw);
    };
    const start = () => { video.play().catch(() => {}); draw(); };
    if (video.readyState >= 2) start();
    else video.addEventListener("loadeddata", start, { once: true });

    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  // texture, not wallpaper: quiet enough that headlines and 12px labels stay readable
  // dark: screen blend so the wireframe lines show on black. light: inverted + multiply so black pixels sit on paper
  const themed = isDark
    ? { opacity: 0.3, mixBlendMode: "screen",   filter: "brightness(0.8)" }
    : { opacity: 0.34, mixBlendMode: "multiply", filter: "invert(1) contrast(1.4)" };

  return (
    <>
      <video ref={videoRef} src="/video/pixel-noise.mp4" autoPlay muted loop playsInline aria-hidden="true"
        style={{ position: "fixed", left: -9999, top: 0, width: 2, height: 2, opacity: 0, pointerEvents: "none" }} />
      <canvas ref={canvasRef} aria-hidden="true"
        style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none", transition: `opacity .4s ${EASE}`, ...themed }} />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// APP
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [ready, setReady] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    try { return localStorage.getItem("kara-theme-v2") !== "light"; } catch { return true; }
  });
  const [page, go] = usePage();
  const [projectPage, setProjectPage] = useState(null);

  useEffect(() => { const t = setTimeout(() => setReady(true), 200); return () => clearTimeout(t); }, []);
  useEffect(() => {
    document.body.style.background = isDark ? "#100f0e" : "#e9e7e1";
    try { localStorage.setItem("kara-theme-v2", isDark ? "dark" : "light"); } catch (e) { /* ignore */ }
  }, [isDark]);
  useEffect(() => { setProjectPage(null); }, [page]);

  const openProject  = useCallback(i => { setProjectPage(i); window.scrollTo(0, 0); }, []);
  const closeProject = useCallback(() => { setProjectPage(null); window.scrollTo(0, 0); }, []);
  const prevProject  = useCallback(() => setProjectPage(i => (i - 1 + TOTAL) % TOTAL), []);
  const nextProject  = useCallback(() => setProjectPage(i => (i + 1) % TOTAL), []);
  const toggleTheme  = useCallback(() => setIsDark(v => !v), []);
  const navigate     = useCallback((p) => { setProjectPage(null); go(p); }, [go]);

  const detail = projectPage !== null;

  return (
    <div className={isDark ? "theme-dark" : "theme-light"} style={{ background: BG, color: INK, minHeight: "100vh", transition: `background-color .4s ${EASE}, color .4s ${EASE}` }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@500;600;700&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap');
        .theme-light { --bg:#e9e7e1; --bg-rgb:233 231 225; --ink:#14140f; --ink-rgb:20 20 15; --paper:#ffffff; --panel:#14140f; }
        .theme-dark  { --bg:#100f0e; --bg-rgb:16 15 14;   --ink:#f0efe9; --ink-rgb:240 239 233; --paper:#1b1a18; --panel:#000000; }
        html { scroll-behavior: smooth; -webkit-font-smoothing: antialiased; }
        a, button { cursor: pointer; }
        ::selection { background: var(--ink); color: var(--bg); }
        ::-webkit-scrollbar { width: 0; height: 0; }
        :focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
        .btn-ic { transition: background-color .16s ${EASE}; }
        .btn-ic:hover { background-color: rgb(var(--ink-rgb) / 0.06) !important; }
        @keyframes pageIn { from { opacity: 0; } to { opacity: 1; } }
        html, body { overflow-x: clip; }
        @media (max-width: 700px) {
          .hero { grid-template-columns: 1fr !important; grid-template-rows: auto !important; height: auto !important; min-height: calc(100svh - 56px) !important; padding: 0 20px !important; gap: 0 !important; }
          .hero-left { padding-top: 96px !important; }
          .hero-logo { width: 100% !important; }
          .hero-right { padding-top: 40px !important; padding-bottom: 40px !important; gap: 48px; }
          .hero-lbl-l { top: 24px !important; left: 20px !important; }
          .hero-lbl-r { top: 44px !important; left: 20px !important; right: auto !important; }
        }
      `}</style>

      <CursorLabel />
      <NoiseBackground isDark={isDark} />

      <div style={{ position: "relative", zIndex: 1 }}>
        {detail ? (
          <ProjectPage project={PROJECTS[projectPage]} onBack={closeProject} onPrev={prevProject} onNext={nextProject} totalProjects={TOTAL} isDark={isDark} />
        ) : (
          <>
            <Nav page={page} onNav={navigate} isDark={isDark} onToggleTheme={toggleTheme} />
            <main style={{ paddingTop: 56, minHeight: "calc(100vh - 130px)" }}>
              <div key={page} style={{ animation: `pageIn .4s ${EASE}` }}>
                {page === "work" ? <WorkSection onOpen={openProject} />
                  : page === "about" ? <About />
                  : page === "contact" ? <ContactFooter onNav={navigate} />
                  : <HomePage ready={ready} isDark={isDark} onOpen={openProject} onNav={navigate} />}
              </div>
            </main>
            {page !== "contact" && page !== "home" && <SiteFooter onNav={navigate} />}
          </>
        )}
      </div>
    </div>
  );
}
