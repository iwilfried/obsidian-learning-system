import { useEffect, useRef, useState } from "react";

// ─── Scroll-Reveal Hook ───────────────────────────────────────────────────────
function useReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

// ─── Particle Background ──────────────────────────────────────────────────────
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const particles: { x: number; y: number; vx: number; vy: number; r: number; color: string }[] = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 0.5,
        color: Math.random() > 0.5 ? "rgba(56,189,248,0.6)" : "rgba(16,185,129,0.6)",
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      });
      // Draw connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(56,189,248,${0.15 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

// ─── Smooth scroll helper ────────────────────────────────────────────────────
function scrollTo(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ─── Navigation ───────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState("");

  const links = [
    { id: "wie-es-funktioniert", label: "Wie es funktioniert" },
    { id: "vault", label: "Vault" },
    { id: "claude-md", label: "claude.md" },
    { id: "lernkreislauf", label: "Lernkreislauf" },
    { id: "zeitachse", label: "Zeitachse" },
  ];

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Close menu on scroll
  useEffect(() => {
    if (!menuOpen) return;
    const handler = () => setMenuOpen(false);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, [menuOpen]);

  // Intersection Observer: track which section is in view
  useEffect(() => {
    const sectionIds = links.map((l) => l.id);
    const observers: IntersectionObserver[] = [];
    // Map to track intersection ratios
    const ratioMap: Record<string, number> = {};

    const pickActive = () => {
      // Pick the section with the highest intersection ratio
      let best = "";
      let bestRatio = 0;
      for (const id of sectionIds) {
        if ((ratioMap[id] ?? 0) > bestRatio) {
          bestRatio = ratioMap[id];
          best = id;
        }
      }
      setActiveId(best);
    };

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          ratioMap[id] = entry.intersectionRatio;
          pickActive();
        },
        { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1.0], rootMargin: "-64px 0px 0px 0px" }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNavClick = (id: string) => {
    setMenuOpen(false);
    setTimeout(() => scrollTo(id), 50);
  };

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          background: scrolled || menuOpen ? "rgba(15,23,42,0.95)" : "transparent",
          backdropFilter: scrolled || menuOpen ? "blur(16px)" : "none",
          borderBottom: scrolled || menuOpen ? "1px solid rgba(255,255,255,0.06)" : "none",
        }}
      >
        <div className="container flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => { setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="font-display font-bold text-lg gradient-text bg-transparent border-none p-0"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Obsidian ✦ KI
          </button>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6">
            {links.map((l) => {
              const isActive = activeId === l.id;
              return (
                <button
                  key={l.id}
                  onClick={() => scrollTo(l.id)}
                  className="relative text-sm transition-all duration-300 bg-transparent border-none p-0"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    color: isActive ? "#38bdf8" : "rgba(255,255,255,0.55)",
                    fontWeight: isActive ? 600 : 400,
                  }}
                >
                  {l.label}
                  {/* Active underline indicator */}
                  <span
                    className="absolute -bottom-1 left-0 right-0 h-px rounded-full transition-all duration-300"
                    style={{
                      background: "linear-gradient(90deg, #38bdf8, #10b981)",
                      opacity: isActive ? 1 : 0,
                      transform: isActive ? "scaleX(1)" : "scaleX(0)",
                      transformOrigin: "left",
                    }}
                  />
                </button>
              );
            })}
          </div>

          {/* Hamburger button (mobile only) */}
          <button
            className="md:hidden flex flex-col justify-center items-center w-10 h-10 gap-1.5 bg-transparent border-none p-0"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Menü schließen" : "Menü öffnen"}
          >
            <span
              className="block w-6 h-0.5 rounded-full transition-all duration-300"
              style={{
                background: "rgba(255,255,255,0.85)",
                transform: menuOpen ? "translateY(8px) rotate(45deg)" : "none",
              }}
            />
            <span
              className="block w-6 h-0.5 rounded-full transition-all duration-300"
              style={{
                background: "rgba(255,255,255,0.85)",
                opacity: menuOpen ? 0 : 1,
              }}
            />
            <span
              className="block w-6 h-0.5 rounded-full transition-all duration-300"
              style={{
                background: "rgba(255,255,255,0.85)",
                transform: menuOpen ? "translateY(-8px) rotate(-45deg)" : "none",
              }}
            />
          </button>
        </div>

        {/* Mobile dropdown */}
        <div
          className="md:hidden overflow-hidden transition-all duration-300"
          style={{
            maxHeight: menuOpen ? "320px" : "0px",
            borderTop: menuOpen ? "1px solid rgba(255,255,255,0.06)" : "none",
          }}
        >
          <div className="flex flex-col px-6 py-4 gap-1">
            {links.map((l, i) => {
              const isActive = activeId === l.id;
              return (
              <button
                key={l.id}
                onClick={() => handleNavClick(l.id)}
                className="text-left py-3 text-base font-medium bg-transparent border-none transition-colors duration-200 flex items-center gap-2"
                style={{
                  color: isActive ? "#38bdf8" : "rgba(255,255,255,0.75)",
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: isActive ? 600 : 400,
                  borderBottom: i < links.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                  transitionDelay: menuOpen ? `${i * 40}ms` : "0ms",
                }}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.color = "#38bdf8"; }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.color = "rgba(255,255,255,0.75)"; }}
              >
                {/* Active dot indicator */}
                {isActive && (
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #38bdf8, #10b981)" }}
                  />
                )}
                {l.label}
              </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Backdrop overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          style={{ background: "rgba(0,0,0,0.4)" }}
          onClick={() => setMenuOpen(false)}
        />
      )}
    </>
  );
}

// ─── Hero Section ─────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{
        background: `linear-gradient(to bottom, rgba(15,23,42,0.7) 0%, rgba(15,23,42,0.95) 100%), url('https://d2xsxph8kpxj0f.cloudfront.net/92327429/FWEfnGrKukQrbYvpkCDzy2/hero-bg-C9ymoqLQDKbyoNq6aC5URS.png') center/cover no-repeat`,
      }}
    >
      <ParticleCanvas />
      <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-8"
          style={{
            background: "rgba(56,189,248,0.1)",
            border: "1px solid rgba(56,189,248,0.25)",
            color: "rgba(56,189,248,1)",
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 pulse-glow inline-block" />
          Claude Code + Obsidian + Notebook LM
        </div>
        <h1
          className="text-5xl md:text-7xl font-bold leading-tight mb-6"
          style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#fff" }}
        >
          Obsidian als{" "}
          <span className="gradient-text">lernendes System</span>
        </h1>
        <p
          className="text-lg md:text-xl mb-10 max-w-2xl mx-auto"
          style={{ color: "rgba(255,255,255,0.65)", fontFamily: "'Inter', sans-serif", lineHeight: 1.7 }}
        >
          Wie ein KI-Workflow mit jeder Nutzung besser wird — und wie die{" "}
          <code
            className="px-2 py-0.5 rounded text-sm"
            style={{
              background: "rgba(56,189,248,0.12)",
              color: "#38bdf8",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            claude.md
          </code>{" "}
          das Gehirn hinter dem System ist.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => scrollTo("wie-es-funktioniert")}
            className="px-8 py-3 rounded-lg font-semibold text-sm transition-all duration-200 active:scale-95 border-none"
            style={{
              background: "linear-gradient(135deg, #38bdf8, #10b981)",
              color: "#0f172a",
              fontFamily: "'Space Grotesk', sans-serif",
              boxShadow: "0 0 24px rgba(56,189,248,0.3)",
            }}
          >
            Workflow erkunden →
          </button>
          <button
            onClick={() => scrollTo("claude-md")}
            className="px-8 py-3 rounded-lg font-semibold text-sm transition-all duration-200 active:scale-95"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.85)",
              fontFamily: "'Space Grotesk', sans-serif",
            }}
          >
            claude.md verstehen
          </button>
        </div>
      </div>
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ color: "rgba(255,255,255,0.3)" }}
      >
        <span className="text-xs" style={{ fontFamily: "'Inter', sans-serif" }}>
          Scrollen
        </span>
        <div
          className="w-0.5 h-8 rounded-full"
          style={{ background: "linear-gradient(to bottom, rgba(56,189,248,0.6), transparent)" }}
        />
      </div>
    </section>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────────
function HowItWorks() {
  useReveal();
  const steps = [
    {
      num: "01",
      color: "#38bdf8",
      title: "PDF / YouTube eingeben",
      desc: "Ein einzelner Prompt startet den gesamten Workflow. Claude Code übernimmt die Steuerung.",
      icon: "📄",
    },
    {
      num: "02",
      color: "#10b981",
      title: "Notebook LM analysiert",
      desc: "Die Inhalte werden auf Google-Infrastruktur verarbeitet — ohne eigene Token-Kosten.",
      icon: "🧠",
    },
    {
      num: "03",
      color: "#818cf8",
      title: "Ergebnisse in Obsidian",
      desc: "Alle Outputs werden als Markdown-Dateien im Vault gespeichert und verlinkt.",
      icon: "🗂️",
    },
    {
      num: "04",
      color: "#f59e0b",
      title: "claude.md lernt mit",
      desc: "Claude Code liest den Vault und verfeinert sein Profil nach jeder Session.",
      icon: "🔄",
    },
  ];

  return (
    <section id="wie-es-funktioniert" className="py-24 px-6" style={{ background: "#0f172a" }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16 reveal">
          <span
            className="text-xs font-mono uppercase tracking-widest mb-4 block"
            style={{ color: "#38bdf8", fontFamily: "'JetBrains Mono', monospace" }}
          >
            Der Prozess
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#fff" }}
          >
            Wie es funktioniert
          </h2>
          <p
            className="mt-4 text-lg max-w-2xl mx-auto"
            style={{ color: "rgba(255,255,255,0.55)", fontFamily: "'Inter', sans-serif" }}
          >
            Vier Schritte, ein selbstverstärkender Kreislauf.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <div
              key={i}
              className="glass-card glass-card-hover p-6 reveal"
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div
                className="text-3xl mb-4"
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  color: s.color,
                  opacity: 0.25,
                  fontSize: "3rem",
                  lineHeight: 1,
                }}
              >
                {s.num}
              </div>
              <div className="text-3xl mb-3">{s.icon}</div>
              <h3
                className="font-semibold text-lg mb-2"
                style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#fff" }}
              >
                {s.title}
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "rgba(255,255,255,0.55)", fontFamily: "'Inter', sans-serif" }}
              >
                {s.desc}
              </p>
              <div
                className="mt-4 h-0.5 rounded-full"
                style={{ background: `linear-gradient(to right, ${s.color}, transparent)` }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Vault Section ────────────────────────────────────────────────────────────
function VaultSection() {
  const [activeNode, setActiveNode] = useState<number | null>(null);
  const nodes = [
    { id: 0, x: 50, y: 50, label: "YouTube-Analyse", color: "#38bdf8" },
    { id: 1, x: 20, y: 30, label: "Podcast-Notizen", color: "#10b981" },
    { id: 2, x: 75, y: 25, label: "Recherche", color: "#818cf8" },
    { id: 3, x: 30, y: 70, label: "claude.md", color: "#f59e0b" },
    { id: 4, x: 70, y: 75, label: "Workflow-Skizzen", color: "#10b981" },
    { id: 5, x: 85, y: 50, label: "Lernpfade", color: "#38bdf8" },
  ];
  const edges = [
    [0, 1], [0, 2], [0, 3], [1, 3], [2, 5], [3, 4], [4, 5], [0, 4],
  ];

  return (
    <section id="vault" className="py-24 px-6" style={{ background: "#080f1e" }}>
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Text */}
          <div className="reveal">
            <span
              className="text-xs font-mono uppercase tracking-widest mb-4 block"
              style={{ color: "#10b981", fontFamily: "'JetBrains Mono', monospace" }}
            >
              Persistenter Wissensspeicher
            </span>
            <h2
              className="text-4xl md:text-5xl font-bold mb-6"
              style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#fff" }}
            >
              Der Obsidian{" "}
              <span style={{ color: "#10b981" }}>Vault</span>
            </h2>
            <p
              className="text-lg leading-relaxed mb-6"
              style={{ color: "rgba(255,255,255,0.65)", fontFamily: "'Inter', sans-serif" }}
            >
              Obsidian speichert alle Ergebnisse als lokale Markdown-Dateien in einem Ordner — dem{" "}
              <strong style={{ color: "#fff" }}>Vault</strong>. Claude Code startet mit diesem Ordner
              als Arbeitsverzeichnis und kann damit alle Dateien direkt lesen und schreiben.
            </p>
            <div className="space-y-4">
              {[
                { icon: "🔗", title: "Backlinks", desc: "[[Doppelte Klammern]] erzeugen automatische Verlinkungen zwischen Notizen." },
                { icon: "🗺️", title: "Graph-Ansicht", desc: "Obsidian visualisiert alle Verbindungen als interaktiven Wissensgraphen." },
                { icon: "📝", title: "Markdown-nativ", desc: "Alle Dateien sind einfaches Markdown — lesbar, portierbar, zukunftssicher." },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex gap-4 p-4 rounded-xl"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <span className="text-2xl flex-shrink-0">{item.icon}</span>
                  <div>
                    <div
                      className="font-semibold mb-1"
                      style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#fff" }}
                    >
                      {item.title}
                    </div>
                    <div
                      className="text-sm"
                      style={{ color: "rgba(255,255,255,0.55)", fontFamily: "'Inter', sans-serif" }}
                    >
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Graph */}
          <div className="reveal" style={{ transitionDelay: "150ms" }}>
            <div
              className="relative rounded-2xl overflow-hidden"
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.08)",
                aspectRatio: "1",
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full" style={{ padding: "8%" }}>
                {/* Edges */}
                {edges.map(([a, b], i) => (
                  <line
                    key={i}
                    x1={nodes[a].x}
                    y1={nodes[a].y}
                    x2={nodes[b].x}
                    y2={nodes[b].y}
                    stroke="rgba(56,189,248,0.2)"
                    strokeWidth="0.5"
                  />
                ))}
                {/* Nodes */}
                {nodes.map((n) => (
                  <g
                    key={n.id}
                    onClick={() => setActiveNode(activeNode === n.id ? null : n.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={activeNode === n.id ? 5 : 3.5}
                      fill={n.color}
                      opacity={activeNode === null || activeNode === n.id ? 1 : 0.4}
                      style={{ transition: "all 200ms ease-out" }}
                    />
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={activeNode === n.id ? 8 : 6}
                      fill={n.color}
                      opacity={activeNode === n.id ? 0.15 : 0.06}
                      style={{ transition: "all 200ms ease-out" }}
                    />
                    <text
                      x={n.x}
                      y={n.y + 8}
                      textAnchor="middle"
                      fontSize="4"
                      fill="rgba(255,255,255,0.7)"
                      style={{ fontFamily: "'Inter', sans-serif", pointerEvents: "none" }}
                    >
                      {n.label}
                    </text>
                  </g>
                ))}
              </svg>
              {activeNode !== null && (
                <div
                  className="absolute bottom-4 left-4 right-4 p-3 rounded-lg text-sm"
                  style={{
                    background: "rgba(15,23,42,0.9)",
                    border: `1px solid ${nodes[activeNode].color}40`,
                    color: "#fff",
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  <span style={{ color: nodes[activeNode].color, fontWeight: 600 }}>
                    {nodes[activeNode].label}
                  </span>{" "}
                  — Klicke auf einen Knoten, um Verbindungen zu sehen.
                </div>
              )}
              <div
                className="absolute top-4 left-4 text-xs"
                style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'JetBrains Mono', monospace" }}
              >
                Obsidian Graph-Ansicht (interaktiv)
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── claude.md Section ────────────────────────────────────────────────────────
function ClaudeMdSection() {
  const [activeTab, setActiveTab] = useState(0);
  const tabs = [
    {
      label: "Arbeitsstil",
      content: `# Arbeitsstil

Ich bevorzuge strukturierte Markdown-Dokumente
mit klaren Überschriften und Abschnitten.

Ausgaben sollen immer:
- Präzise und auf den Punkt sein
- Deutsche Fachbegriffe verwenden
- Mit Quellenangaben versehen sein`,
    },
    {
      label: "Konventionen",
      content: `# Konventionen

## Dateinamensschema
YYYY-MM-DD_Thema.md

## Verlinkungen
Immer [[Backlinks]] für Querverweise nutzen.

## Tags
#recherche #workflow #ki #obsidian`,
    },
    {
      label: "Präferenzen",
      content: `# Präferenzen

Ausgabeformat: Markdown
Sprache: Deutsch
Länge: Mittel (500–800 Wörter)

Bevorzugte Strukturen:
- Tabellen für Vergleiche
- Nummerierte Listen für Prozesse
- Blockquotes für Definitionen`,
    },
  ];

  return (
    <section id="claude-md" className="py-24 px-6" style={{ background: "#0f172a" }}>
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Visual */}
          <div className="reveal order-2 lg:order-1">
            <div
              className="rounded-2xl overflow-hidden float-anim"
              style={{ border: "1px solid rgba(56,189,248,0.2)", boxShadow: "0 0 40px rgba(56,189,248,0.1)" }}
            >
              <img
                src="https://d2xsxph8kpxj0f.cloudfront.net/92327429/FWEfnGrKukQrbYvpkCDzy2/claude-md-visual-oFjEMbu4eM9WAZm5aQPvoF.png"
                alt="claude.md Visualisierung"
                className="w-full object-contain"
              />
            </div>
          </div>

          {/* Text + Interactive Tabs */}
          <div className="reveal order-1 lg:order-2" style={{ transitionDelay: "100ms" }}>
            <span
              className="text-xs font-mono uppercase tracking-widest mb-4 block"
              style={{ color: "#38bdf8", fontFamily: "'JetBrains Mono', monospace" }}
            >
              Das KI-Gedächtnis
            </span>
            <h2
              className="text-4xl md:text-5xl font-bold mb-6"
              style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#fff" }}
            >
              Die{" "}
              <code
                className="px-3 py-1 rounded-lg text-3xl md:text-4xl"
                style={{
                  background: "rgba(56,189,248,0.1)",
                  color: "#38bdf8",
                  fontFamily: "'JetBrains Mono', monospace",
                  border: "1px solid rgba(56,189,248,0.2)",
                }}
              >
                claude.md
              </code>
            </h2>
            <p
              className="text-lg leading-relaxed mb-8"
              style={{ color: "rgba(255,255,255,0.65)", fontFamily: "'Inter', sans-serif" }}
            >
              Eine spezielle Konfigurationsdatei, die Claude Code beim Projektstart automatisch einliest.
              Sie ist kein technisches Konfigurationsformat, sondern ein{" "}
              <strong style={{ color: "#fff" }}>natürlichsprachliches Profil</strong> — eine
              Betriebsanleitung für Claude.
            </p>

            {/* Tabs */}
            <div>
              <div className="flex gap-2 mb-4">
                {tabs.map((t, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveTab(i)}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                    style={{
                      background: activeTab === i ? "rgba(56,189,248,0.15)" : "rgba(255,255,255,0.04)",
                      border: `1px solid ${activeTab === i ? "rgba(56,189,248,0.4)" : "rgba(255,255,255,0.08)"}`,
                      color: activeTab === i ? "#38bdf8" : "rgba(255,255,255,0.55)",
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div
                className="rounded-xl p-5 font-mono text-sm leading-relaxed"
                style={{
                  background: "rgba(0,0,0,0.4)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "rgba(255,255,255,0.8)",
                  fontFamily: "'JetBrains Mono', monospace",
                  minHeight: "180px",
                  whiteSpace: "pre-wrap",
                }}
              >
                {tabs[activeTab].content}
              </div>
            </div>

            <div
              className="mt-6 p-4 rounded-xl flex gap-3"
              style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}
            >
              <span className="text-xl flex-shrink-0">💡</span>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "rgba(255,255,255,0.7)", fontFamily: "'Inter', sans-serif" }}
              >
                <strong style={{ color: "#10b981" }}>Pflege-Prompt:</strong> „Bitte aktualisiere meine
                claude.md, damit sie meine Präferenzen besser widerspiegelt." — Claude liest den Vault
                und schreibt die Datei automatisch fort.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Feedback Loop Section ────────────────────────────────────────────────────
function FeedbackLoop() {
  const [step, setStep] = useState(0);
  const loopSteps = [
    { label: "Workflow ausführen", icon: "▶", color: "#38bdf8", desc: "Ein Prompt startet die gesamte Pipeline." },
    { label: "Ergebnisse im Vault", icon: "📁", color: "#10b981", desc: "Outputs werden als Markdown gespeichert." },
    { label: "claude.md verfeinern", icon: "✏️", color: "#818cf8", desc: "Claude liest den Vault und aktualisiert sein Profil." },
    { label: "Bessere Ausgaben", icon: "⬆", color: "#f59e0b", desc: "Der nächste Durchlauf liefert präzisere Ergebnisse." },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((s) => (s + 1) % loopSteps.length);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="lernkreislauf" className="py-24 px-6" style={{ background: "#080f1e" }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16 reveal">
          <span
            className="text-xs font-mono uppercase tracking-widest mb-4 block"
            style={{ color: "#818cf8", fontFamily: "'JetBrains Mono', monospace" }}
          >
            Selbstverstärkung
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#fff" }}
          >
            Der{" "}
            <span style={{ color: "#818cf8" }}>Lernkreislauf</span>
          </h2>
          <p
            className="mt-4 text-lg max-w-2xl mx-auto"
            style={{ color: "rgba(255,255,255,0.55)", fontFamily: "'Inter', sans-serif" }}
          >
            Das System verbessert sich nicht durch manuelle Konfiguration, sondern durch die bloße Nutzung.
          </p>
        </div>

        <div className="reveal">
          {/* Circular flow visualization */}
          <div className="relative max-w-2xl mx-auto">
            <div className="grid grid-cols-2 gap-6">
              {loopSteps.map((s, i) => (
                <div
                  key={i}
                  className="p-6 rounded-2xl transition-all duration-500"
                  style={{
                    background: step === i ? `${s.color}15` : "rgba(255,255,255,0.03)",
                    border: `1px solid ${step === i ? `${s.color}50` : "rgba(255,255,255,0.06)"}`,
                    boxShadow: step === i ? `0 0 24px ${s.color}20` : "none",
                    transform: step === i ? "scale(1.03)" : "scale(1)",
                  }}
                >
                  <div
                    className="text-3xl mb-3 font-bold"
                    style={{ color: step === i ? s.color : "rgba(255,255,255,0.25)" }}
                  >
                    {s.icon}
                  </div>
                  <div
                    className="font-semibold mb-2"
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      color: step === i ? "#fff" : "rgba(255,255,255,0.5)",
                    }}
                  >
                    {s.label}
                  </div>
                  <div
                    className="text-sm leading-relaxed"
                    style={{ color: "rgba(255,255,255,0.45)", fontFamily: "'Inter', sans-serif" }}
                  >
                    {s.desc}
                  </div>
                  {step === i && (
                    <div
                      className="mt-3 h-0.5 rounded-full"
                      style={{ background: `linear-gradient(to right, ${s.color}, transparent)` }}
                    />
                  )}
                </div>
              ))}
            </div>
            {/* Center arrow */}
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              style={{ fontSize: "2rem", color: "rgba(255,255,255,0.15)" }}
            >
              🔄
            </div>
          </div>
        </div>

        {/* Key insight */}
        <div
          className="mt-16 p-8 rounded-2xl reveal text-center"
          style={{
            background: "rgba(129,140,248,0.06)",
            border: "1px solid rgba(129,140,248,0.2)",
          }}
        >
          <blockquote
            className="text-xl md:text-2xl font-medium leading-relaxed"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: "rgba(255,255,255,0.85)" }}
          >
            „Je öfter der Workflow ausgeführt wird, desto besser passt er sich an den eigenen
            Arbeitsstil an — nach einem Monat spürbar, nach einem Jahr{" "}
            <span style={{ color: "#818cf8" }}>nachhaltig transformativ</span>."
          </blockquote>
        </div>
      </div>
    </section>
  );
}

// ─── Timeline Section ─────────────────────────────────────────────────────────
function Timeline() {
  const milestones = [
    {
      period: "1 Woche",
      effect: "Erste Konventionen",
      desc: "Kaum spürbar — Claude beginnt, erste Muster und Präferenzen festzuhalten.",
      color: "#38bdf8",
      progress: 15,
    },
    {
      period: "1 Monat",
      effect: "Deutliche Anpassung",
      desc: "Ausgaben passen sich merklich an den persönlichen Arbeitsstil an.",
      color: "#10b981",
      progress: 40,
    },
    {
      period: "6 Monate",
      effect: "Antizipation",
      desc: "Claude antizipiert Präferenzen, ohne dass sie explizit genannt werden müssen.",
      color: "#818cf8",
      progress: 72,
    },
    {
      period: "1 Jahr +",
      effect: "Tiefer Assistent",
      desc: "Ein tiefes, personalisiertes Profil — Claude agiert wie ein gut eingearbeiteter Assistent.",
      color: "#f59e0b",
      progress: 100,
    },
  ];

  return (
    <section id="zeitachse" className="py-24 px-6" style={{ background: "#0f172a" }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16 reveal">
          <span
            className="text-xs font-mono uppercase tracking-widest mb-4 block"
            style={{ color: "#f59e0b", fontFamily: "'JetBrains Mono', monospace" }}
          >
            Zeitlicher Lerneffekt
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#fff" }}
          >
            Wachstum über{" "}
            <span style={{ color: "#f59e0b" }}>Zeit</span>
          </h2>
        </div>

        <div className="space-y-6">
          {milestones.map((m, i) => (
            <div
              key={i}
              className="glass-card glass-card-hover p-6 reveal"
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className="flex flex-col md:flex-row md:items-center gap-4">
                <div
                  className="flex-shrink-0 text-center md:text-left"
                  style={{ minWidth: "120px" }}
                >
                  <div
                    className="text-2xl font-bold"
                    style={{ fontFamily: "'Space Grotesk', sans-serif", color: m.color }}
                  >
                    {m.period}
                  </div>
                  <div
                    className="text-sm font-medium mt-1"
                    style={{ color: "rgba(255,255,255,0.6)", fontFamily: "'Inter', sans-serif" }}
                  >
                    {m.effect}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="mb-3">
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{ background: "rgba(255,255,255,0.06)" }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{
                          width: `${m.progress}%`,
                          background: `linear-gradient(to right, ${m.color}, ${m.color}80)`,
                          boxShadow: `0 0 8px ${m.color}60`,
                        }}
                      />
                    </div>
                  </div>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "rgba(255,255,255,0.6)", fontFamily: "'Inter', sans-serif" }}
                  >
                    {m.desc}
                  </p>
                </div>
                <div
                  className="flex-shrink-0 text-right text-2xl font-bold"
                  style={{ color: m.color, fontFamily: "'Space Grotesk', sans-serif", minWidth: "60px" }}
                >
                  {m.progress}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Tools Overview ───────────────────────────────────────────────────────────
function ToolsOverview() {
  const tools = [
    {
      name: "Claude Code",
      role: "Zentrale Steuereinheit",
      desc: "Führt alle Skills aus, liest den Vault, schreibt die claude.md und orchestriert den gesamten Workflow.",
      color: "#38bdf8",
      icon: "⚡",
    },
    {
      name: "Skill Creator",
      role: "Fähigkeiten-Builder",
      desc: "Erstellt und kombiniert wiederverwendbare Skills zu einem einzigen Slash-Befehl.",
      color: "#10b981",
      icon: "🔧",
    },
    {
      name: "Notebook LM",
      role: "KI-Analyse (kostenlos)",
      desc: "Verarbeitet bis zu 50 Quellen auf Google-Infrastruktur — ohne eigene Token-Kosten.",
      color: "#818cf8",
      icon: "🧪",
    },
    {
      name: "Obsidian",
      role: "Wissensspeicher",
      desc: "Persistenter Vault mit Backlinks, Graph-Ansicht und Markdown-nativer Speicherung.",
      color: "#f59e0b",
      icon: "💎",
    },
  ];

  return (
    <section className="py-24 px-6" style={{ background: "#080f1e" }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16 reveal">
          <span
            className="text-xs font-mono uppercase tracking-widest mb-4 block"
            style={{ color: "#38bdf8", fontFamily: "'JetBrains Mono', monospace" }}
          >
            Die vier Bausteine
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#fff" }}
          >
            Tools &amp; Rollen
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tools.map((t, i) => (
            <div
              key={i}
              className="glass-card glass-card-hover p-8 reveal"
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="text-4xl flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center"
                  style={{ background: `${t.color}15`, border: `1px solid ${t.color}30` }}
                >
                  {t.icon}
                </div>
                <div>
                  <div
                    className="font-bold text-xl mb-1"
                    style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#fff" }}
                  >
                    {t.name}
                  </div>
                  <div
                    className="text-sm font-medium mb-3"
                    style={{ color: t.color, fontFamily: "'Inter', sans-serif" }}
                  >
                    {t.role}
                  </div>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "rgba(255,255,255,0.6)", fontFamily: "'Inter', sans-serif" }}
                  >
                    {t.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


// ─── Checkliste ───────────────────────────────────────────────────────────────
const CHECKLIST_STEPS = [
  {
    phase: "Phase 1 — Obsidian einrichten",
    color: "#38bdf8",
    steps: [
      { id: "obs-1", label: "Obsidian herunterladen & installieren", hint: "obsidian.md/download" },
      { id: "obs-2", label: "Neuen Vault-Ordner anlegen (z. B. ~/KI-Vault)", hint: "Lokaler Ordner auf dem Rechner" },
      { id: "obs-3", label: "Vault in Obsidian öffnen", hint: "File → Open Vault" },
      { id: "obs-4", label: 'Erste Notiz „Willkommen.md“ erstellen', hint: "Ctrl+N / Cmd+N" },
    ],
  },
  {
    phase: "Phase 2 — Claude Code konfigurieren",
    color: "#a78bfa",
    steps: [
      { id: "cc-1", label: "Claude Code installieren (npm install -g @anthropic-ai/claude-code)", hint: "Node.js 18+ erforderlich" },
      { id: "cc-2", label: "Claude Code im Vault-Ordner starten: claude", hint: "Terminal im Vault-Verzeichnis öffnen" },
      { id: "cc-3", label: "ANTHROPIC_API_KEY als Umgebungsvariable setzen", hint: "console.anthropic.com/keys" },
      { id: "cc-4", label: 'Ersten Test-Prompt ausführen: „Lege eine Notiz an“', hint: "Prüfen ob .md-Datei im Vault erscheint" },
    ],
  },
  {
    phase: "Phase 3 — claude.md anlegen",
    color: "#10b981",
    steps: [
      { id: "md-1", label: "Datei claude.md im Vault-Stammverzeichnis erstellen", hint: "Wird von Claude Code automatisch eingelesen" },
      { id: "md-2", label: 'Arbeitsstil dokumentieren (Sprache, Format, Tiefe)', hint: 'Z. B. „Ausgaben auf Deutsch, Markdown mit H2-Struktur“' },
      { id: "md-3", label: 'Konventionen festlegen (Dateinamen, Ordnerstruktur)', hint: 'Z. B. „JJJJ-MM-TT_Thema.md“' },
      { id: "md-4", label: "Ersten Pflege-Prompt ausführen", hint: '„Bitte aktualisiere meine claude.md“' },
    ],
  },
  {
    phase: "Phase 4 — Skill Creator & Notebook LM",
    color: "#f59e0b",
    steps: [
      { id: "sk-1", label: "Skill Creator in Claude Code aktivieren: /skill-creator", hint: "Erstellt den Skills-Ordner automatisch" },
      { id: "sk-2", label: "YouTube-Skill anlegen lassen", hint: 'Prompt: „Erstelle einen Skill für YouTube-Analyse“' },
      { id: "sk-3", label: "Notebook LM-Account erstellen (notebooklm.google.com)", hint: "Kostenloses Google-Konto genügt" },
      { id: "sk-4", label: "Ersten vollständigen Workflow testen", hint: "YouTube-URL → Analyse → Obsidian-Notiz" },
    ],
  },
];

const STORAGE_KEY = "obsidian-checklist-v1";

function Checklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  });

  const [openPhase, setOpenPhase] = useState<string | null>(CHECKLIST_STEPS[0].phase);

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const togglePhase = (phase: string) => {
    setOpenPhase((prev) => (prev === phase ? null : phase));
  };

  const resetAll = () => {
    setChecked({});
    localStorage.removeItem(STORAGE_KEY);
  };

  const totalSteps = CHECKLIST_STEPS.reduce((s, p) => s + p.steps.length, 0);
  const doneSteps = Object.values(checked).filter(Boolean).length;
  const progress = Math.round((doneSteps / totalSteps) * 100);

  return (
    <section
      id="checkliste"
      className="py-24 px-6"
      style={{ background: "linear-gradient(180deg, #0d1b2e 0%, #0f172a 100%)" }}
    >
      <div className="max-w-3xl mx-auto">
        <div className="reveal text-center mb-12">
          <div
            className="inline-block text-xs font-semibold tracking-widest uppercase mb-4 px-3 py-1 rounded-full"
            style={{
              color: "#38bdf8",
              background: "rgba(56,189,248,0.08)",
              border: "1px solid rgba(56,189,248,0.2)",
              fontFamily: "'Space Grotesk', sans-serif",
            }}
          >
            Einrichtung
          </div>
          <h2
            className="text-4xl md:text-5xl font-bold mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#fff" }}
          >
            In{" "}
            <span className="gradient-text">30 Minuten</span>{" "}
            startklar
          </h2>
          <p className="text-base" style={{ color: "rgba(255,255,255,0.5)", fontFamily: "'Inter', sans-serif" }}>
            Hake jeden Schritt ab — dein Fortschritt wird lokal gespeichert.
          </p>
        </div>

        <div className="reveal mb-10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.6)", fontFamily: "'Inter', sans-serif" }}>
              {doneSteps} von {totalSteps} Schritten abgeschlossen
            </span>
            <span
              className="text-sm font-bold"
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                color: progress === 100 ? "#10b981" : "#38bdf8",
              }}
            >
              {progress}%
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full overflow-hidden"
            style={{ background: "rgba(255,255,255,0.08)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${progress}%`,
                background: progress === 100
                  ? "linear-gradient(90deg, #10b981, #38bdf8)"
                  : "linear-gradient(90deg, #38bdf8, #10b981)",
                boxShadow: progress > 0 ? "0 0 12px rgba(56,189,248,0.5)" : "none",
              }}
            />
          </div>
          {progress === 100 && (
            <p
              className="text-center mt-3 text-sm font-semibold"
              style={{ color: "#10b981", fontFamily: "'Space Grotesk', sans-serif" }}
            >
              ✨ System vollständig eingerichtet — viel Erfolg!
            </p>
          )}
        </div>

        <div className="flex flex-col gap-6">
          {CHECKLIST_STEPS.map((phase) => {
            const phaseDone = phase.steps.filter((s) => checked[s.id]).length;
            const phaseTotal = phase.steps.length;
            const isOpen = openPhase === phase.phase;
            return (
              <div
                key={phase.phase}
                className="reveal rounded-2xl overflow-hidden"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: `1px solid ${isOpen ? phase.color + "44" : phase.color + "22"}`,
                  transition: "border-color 0.3s",
                }}
              >
                {/* Accordion header */}
                <button
                  onClick={() => togglePhase(phase.phase)}
                  className="w-full flex items-center justify-between px-6 py-4 border-none text-left"
                  style={{
                    borderBottom: isOpen ? `1px solid ${phase.color}18` : "none",
                    background: isOpen ? `${phase.color}10` : `${phase.color}06`,
                    transition: "background 0.3s, border-bottom 0.3s",
                    cursor: "pointer",
                  }}
                >
                  <span
                    className="text-sm font-bold tracking-wide"
                    style={{ color: phase.color, fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    {phase.phase}
                  </span>
                  <div className="flex items-center gap-3">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-semibold"
                      style={{
                        background: `${phase.color}18`,
                        color: phase.color,
                        fontFamily: "'Inter', sans-serif",
                      }}
                    >
                      {phaseDone}/{phaseTotal}
                    </span>
                    <svg
                      width="16" height="16" viewBox="0 0 16 16" fill="none"
                      style={{
                        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.35s cubic-bezier(0.23,1,0.32,1)",
                        flexShrink: 0,
                      }}
                    >
                      <path d="M4 6l4 4 4-4" stroke={phase.color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </button>

                {/* Collapsible steps */}
                <div
                  className="flex flex-col overflow-hidden"
                  style={{
                    maxHeight: isOpen ? `${phase.steps.length * 90}px` : "0px",
                    transition: "max-height 0.4s cubic-bezier(0.23,1,0.32,1)",
                  }}
                >
                  {phase.steps.map((step, idx) => {
                    const done = !!checked[step.id];
                    return (
                      <button
                        key={step.id}
                        onClick={() => toggle(step.id)}
                        className="flex items-start gap-4 px-6 py-4 text-left w-full transition-all duration-200 border-none"
                        style={{
                          background: done ? `${phase.color}0a` : "transparent",
                          borderBottom:
                            idx < phase.steps.length - 1
                              ? "1px solid rgba(255,255,255,0.04)"
                              : "none",
                        }}
                      >
                        <span
                          className="flex-shrink-0 mt-0.5 w-5 h-5 rounded-md flex items-center justify-center transition-all duration-200"
                          style={{
                            border: done ? "none" : `2px solid ${phase.color}55`,
                            background: done
                              ? `linear-gradient(135deg, ${phase.color}, ${phase.color}aa)`
                              : "transparent",
                            boxShadow: done ? `0 0 8px ${phase.color}44` : "none",
                          }}
                        >
                          {done && (
                            <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
                              <path
                                d="M1 4L4 7.5L10 1"
                                stroke="#0f172a"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </span>

                        <div className="flex flex-col gap-0.5">
                          <span
                            className="text-sm font-medium transition-all duration-200"
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              color: done ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.85)",
                              textDecoration: done ? "line-through" : "none",
                            }}
                          >
                            {step.label}
                          </span>
                          <span
                            className="text-xs"
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              color: done ? "rgba(255,255,255,0.2)" : `${phase.color}88`,
                            }}
                          >
                            {step.hint}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {doneSteps > 0 && (
          <div className="reveal text-center mt-8">
            <button
              onClick={resetAll}
              className="text-xs px-4 py-2 rounded-lg transition-all duration-200 border"
              style={{
                color: "rgba(255,255,255,0.3)",
                borderColor: "rgba(255,255,255,0.08)",
                background: "transparent",
                fontFamily: "'Inter', sans-serif",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "rgba(255,255,255,0.6)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "rgba(255,255,255,0.3)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
              }}
            >
              Fortschritt zurücksetzen
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer
      className="py-12 px-6 text-center"
      style={{
        background: "#080f1e",
        borderTop: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <div
        className="text-2xl font-bold mb-3 gradient-text"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        Obsidian ✦ Lernendes System
      </div>
      <p
        className="text-sm"
        style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'Inter', sans-serif" }}
      >
        Claude Code + Notebook LM + Obsidian — ein sich selbst verstärkender Wissenskreislauf.
      </p>
    </footer>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Home() {
  useReveal();
  return (
    <div className="min-h-screen" style={{ background: "#0f172a" }}>
      <Nav />
      <Hero />
      <HowItWorks />
      <VaultSection />
      <ClaudeMdSection />
      <FeedbackLoop />
      <Timeline />
      <ToolsOverview />
      <Checklist />
      <Footer />
    </div>
  );
}
