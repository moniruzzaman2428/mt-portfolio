"use client";
// src/components/Chatbot.tsx
// MT Assistant for Md Moniruzzaman Tonoy.
// • Works in any React / Next.js + Tailwind (v3.1+) project — needs only  src/lib/chatknowlage.ts
// • Follows the site's light / dark theme automatically (data-theme="…", class="dark", or the OS setting)
// • Fully responsive: floating card on desktop/tablet, full-screen sheet on phones (keyboard-aware)
// • Long links (e.g. resume URLs) are shortened and wrapped so the layout never breaks

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { createContext, quickRepliesFor, reply, welcome } from "../lib/chatknowlage";
import type { Action, Context, Lang } from "../lib/chatknowlage";

interface Message {
  id: number;
  type: "user" | "bot";
  text: string;
  time: number;
  actions?: Action[];
  suggestions?: string[];
}

type Theme = "light" | "dark";

const STORAGE_KEY = "mt-chatbot-v1";
const TEASER_KEY = "mt-chatbot-teaser";
const MAX_STORED = 40;
const MAX_LENGTH = 300;

/* ───────────── theme detection ───────────── */
function detectTheme(): Theme {
  if (typeof document === "undefined") return "light";
  const el = document.documentElement;
  const attr = el.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  if (el.classList.contains("dark")) return "dark";
  if (el.classList.contains("light")) return "light";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function useSiteTheme(): Theme {
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    const update = () => setTheme(detectTheme());
    update();
    const mo = new MutationObserver(update);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    mq?.addEventListener?.("change", update);
    return () => {
      mo.disconnect();
      mq?.removeEventListener?.("change", update);
    };
  }, []);
  return theme;
}

/* Colour tokens + overflow safety rules (plain CSS so host-site Tailwind remaps can't invert the chat). */
const CSS = `
.mtc-root{
  --c-surface:#ffffff;--c-surface2:#f6f8fc;--c-text:#0f172a;--c-muted:#5b6578;--c-faint:#8a94a8;
  --c-border:#e2e8f0;--c-bot:#ffffff;--c-botborder:#e9eef5;--c-chip:#ffffff;--c-chipborder:#dbe2ec;
  --c-chiphover:#f3efff;--c-input:#f6f8fc;--c-inputborder:#cbd5e1;--c-link:#2563eb;
  --c-actionbg:#f3efff;--c-actionborder:#d9ccff;--c-actiontext:#6d28d9;--c-shadow:rgba(99,60,200,.38);
  --c-teaser:#ffffff;--c-dotborder:#ffffff;
}
.mtc-root[data-mtc-theme="dark"]{
  --c-surface:#0d1120;--c-surface2:#0a0d19;--c-text:#e7eaf6;--c-muted:#a3abc6;--c-faint:#6f7897;
  --c-border:rgba(255,255,255,.11);--c-bot:#161c33;--c-botborder:rgba(255,255,255,.08);--c-chip:rgba(255,255,255,.06);
  --c-chipborder:rgba(255,255,255,.15);--c-chiphover:rgba(139,92,246,.2);--c-input:rgba(255,255,255,.06);
  --c-inputborder:rgba(255,255,255,.15);--c-link:#8ab8ff;--c-actionbg:rgba(139,92,246,.16);
  --c-actionborder:rgba(167,139,250,.42);--c-actiontext:#c9bbff;--c-shadow:rgba(0,0,0,.65);
  --c-teaser:#161c33;--c-dotborder:#0d1120;
}
.mtc-root[data-mtc-theme="dark"] .mtc-sheet{color-scheme:dark}
.mtc-root .mtc-bubble{overflow-wrap:anywhere;word-break:break-word}
.mtc-root .mtc-bubble a{overflow-wrap:anywhere;word-break:break-all}
.mtc-root .mtc-log{overflow-x:hidden}
.mtc-root .mtc-log > *{min-width:0;max-width:100%}
@keyframes mtFadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
`;

/* ───────────── rich text (safe — no innerHTML) ───────────── */

const RICH =
  /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.-]+|\+?880[\s-]?1[3-9]\d{2}[\s-]?\d{6}|01[3-9]\d{2}[\s-]?\d{6}|\*\*[^*]+\*\*|_[^_\n]+_)/g;

/** Show long URLs as "host/path…" so they never blow up the bubble. Full URL stays in href + title. */
const shortUrl = (u: string) => {
  try {
    const x = new URL(u);
    const path = x.pathname !== "/" ? x.pathname : "";
    const s = x.host.replace(/^www\./, "") + path;
    return s.length > 34 ? s.slice(0, 33) + "…" : s;
  } catch {
    return u.length > 34 ? u.slice(0, 33) + "…" : u;
  }
};

function rich(text: string): ReactNode[] {
  const link =
    "inline font-medium text-[color:var(--c-link)] underline underline-offset-2 hover:opacity-80 [overflow-wrap:anywhere] [word-break:break-all]";
  return text.split(RICH).map((part, i) => {
    if (!part) return null;
    if (/^https?:\/\//.test(part))
      return (
        <a key={i} href={part} target="_blank" rel="noopener noreferrer" className={link} title={part}>
          {shortUrl(part)}
        </a>
      );
    if (/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(part))
      return (
        <a key={i} href={`mailto:${part}`} className={link}>
          {part}
        </a>
      );
    if (/^(?:\+?880[\s-]?1[3-9]\d{2}|01[3-9]\d{2})[\s-]?\d{6}$/.test(part)) {
      const d = part.replace(/\D/g, "");
      return (
        <a key={i} href={`tel:${d.startsWith("880") ? "+" + d : "+88" + d}`} className={link}>
          {part}
        </a>
      );
    }
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    if (/^_[^_\n]+_$/.test(part)) return <em key={i} className="text-[color:var(--c-muted)]">{part.slice(1, -1)}</em>;
    return <span key={i}>{part}</span>;
  });
}

const formatTime = (t: number) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const loadSaved = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const j = JSON.parse(raw);
      return {
        messages: (Array.isArray(j.messages) ? j.messages : []) as Message[],
        pref: (j.pref ?? "auto") as "auto" | Lang,
        name: j.name as string | undefined,
      };
    }
  } catch {
    /* ignore (SSR / storage blocked) */
  }
  return { messages: [] as Message[], pref: "auto" as "auto" | Lang, name: undefined as string | undefined };
};

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <defs>
        <linearGradient id="mtg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a86ff" />
          <stop offset=".55" stopColor="#8338ec" />
          <stop offset="1" stopColor="#ff006e" />
        </linearGradient>
      </defs>
      <rect x="1.5" y="1.5" width="61" height="61" rx="16" fill="#05060a" stroke="url(#mtg)" strokeWidth="2.5" />
      <path d="M12 44V20l9 13 9-13v24M35 20h18M44 20v24" fill="none" stroke="url(#mtg)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ACTION_CLASS =
  "inline-block max-w-full truncate rounded-full border border-[color:var(--c-actionborder)] bg-[color:var(--c-actionbg)] px-3 py-1.5 text-xs font-semibold text-[color:var(--c-actiontext)] transition hover:opacity-80";

/* ───────────── component ───────────── */

export default function Chatbot() {
  const theme = useSiteTheme();
  const [isOpen, setIsOpen] = useState(false); // drives the animation
  const [mounted, setMounted] = useState(false); // keeps the window in the DOM while it animates out
  const [messages, setMessages] = useState<Message[]>(() => loadSaved().messages);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showTeaser, setShowTeaser] = useState(false);
  const [lang, setLang] = useState<Lang>(() => {
    const s = loadSaved();
    if (s.pref !== "auto") return s.pref;
    return typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("bn") ? "bn" : "en";
  });

  const ctx = useRef<Context | null>(null);
  const prefRef = useRef<"auto" | Lang>(loadSaved().pref);
  const nameRef = useRef<string | undefined>(loadSaved().name);
  const idRef = useRef(Date.now());
  const timers = useRef<number[]>([]);
  const closeTimer = useRef<number | undefined>(undefined);
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = () => ++idRef.current;
  const t = (bn: string, en: string) => (lang === "bn" ? bn : en);

  const getCtx = (): Context => {
    if (!ctx.current) {
      const c = createContext(lang);
      c.pref = prefRef.current;
      c.name = nameRef.current;
      ctx.current = c;
    }
    return ctx.current;
  };

  const openChat = () => {
    window.clearTimeout(closeTimer.current);
    setShowTeaser(false);
    setMounted(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setIsOpen(true)));
  };
  const closeChat = () => {
    setIsOpen(false);
    closeTimer.current = window.setTimeout(() => setMounted(false), 320);
  };

  /* welcome on first open */
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const w = welcome(getCtx());
      setMessages([{ id: nextId(), type: "bot", text: w.text, time: Date.now(), suggestions: w.suggestions }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  /* remember the conversation */
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ messages: messages.slice(-MAX_STORED), pref: prefRef.current, name: ctx.current?.name ?? nameRef.current })
      );
    } catch {
      /* ignore */
    }
  }, [messages, lang]);

  /* auto scroll */
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  /* focus + Esc */
  useEffect(() => {
    if (!isOpen) return;
    const id = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 350);
    const onEsc = (e: globalThis.KeyboardEvent) => e.key === "Escape" && closeChat();
    window.addEventListener("keydown", onEsc);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", onEsc);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  /* phones: lock page scroll behind the sheet + follow the on-screen keyboard (visualViewport) */
  useEffect(() => {
    if (!isOpen) return;
    const fullScreen = () => window.matchMedia("(max-width: 639px), (max-height: 520px)").matches;
    const root = rootRef.current;
    const vv = window.visualViewport;
    const prevOverflow = document.body.style.overflow;
    if (fullScreen()) document.body.style.overflow = "hidden";

    const sync = () => {
      if (!root) return;
      if (fullScreen() && vv) {
        root.style.setProperty("--mtc-h", `${vv.height}px`);
        root.style.setProperty("--mtc-top", `${vv.offsetTop}px`);
      } else {
        root.style.removeProperty("--mtc-h");
        root.style.removeProperty("--mtc-top");
      }
    };
    sync();
    vv?.addEventListener("resize", sync);
    vv?.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      document.body.style.overflow = prevOverflow;
      vv?.removeEventListener("resize", sync);
      vv?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      root?.style.removeProperty("--mtc-h");
      root?.style.removeProperty("--mtc-top");
    };
  }, [isOpen]);

  /* "need help?" teaser, once per session */
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(TEASER_KEY) === "1";
    } catch {
      /* ignore */
    }
    if (seen) return;
    const show = window.setTimeout(() => {
      setShowTeaser(true);
      try {
        sessionStorage.setItem(TEASER_KEY, "1");
      } catch {
        /* ignore */
      }
    }, 6000);
    const hide = window.setTimeout(() => setShowTeaser(false), 16000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach(window.clearTimeout);
      window.clearTimeout(closeTimer.current);
    },
    []
  );

  /** "scroll to a section" — the only on-page command that makes sense on any site */
  const scrollTo = (selector: string) => {
    if (window.matchMedia("(max-width: 639px), (max-height: 520px)").matches) closeChat();
    window.setTimeout(() => document.querySelector(selector)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  };

  const sendMessage = (text: string) => {
    const userText = text.trim().slice(0, MAX_LENGTH);
    if (!userText || isTyping) return;

    setMessages((p) => [...p, { id: nextId(), type: "user", text: userText, time: Date.now() }]);
    setInput("");
    setIsTyping(true);

    const r = reply(userText, getCtx());
    ctx.current = r.ctx;
    setLang(r.ctx.lang);
    const delay = Math.min(1300, 420 + r.reply.text.length * 4);

    const id = window.setTimeout(() => {
      setMessages((p) => [
        ...p,
        { id: nextId(), type: "bot", text: r.reply.text, time: Date.now(), actions: r.reply.actions, suggestions: r.reply.suggestions },
      ]);
      setIsTyping(false);
      r.reply.commands.forEach((c) => c.startsWith("scroll:") && scrollTo(c.slice(7)));
    }, delay);
    timers.current.push(id);
  };

  const clearChat = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    setIsTyping(false);
    setInput("");
    const c = createContext(lang);
    c.pref = prefRef.current;
    c.name = ctx.current?.name ?? nameRef.current;
    ctx.current = c;
    const w = welcome(c);
    setMessages([{ id: nextId(), type: "bot", text: w.text, time: Date.now(), suggestions: w.suggestions }]);
  };

  const toggleLang = () => {
    const next: Lang = lang === "bn" ? "en" : "bn";
    prefRef.current = next;
    setLang(next);
    if (ctx.current) {
      ctx.current.pref = next;
      ctx.current.lang = next;
    }
    const chips = quickRepliesFor(next);
    setMessages((p) => {
      const k = p.map((m) => m.type).lastIndexOf("bot");
      return k < 0 ? p : p.map((m, i) => (i === k && m.suggestions ? { ...m, suggestions: chips } : m));
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return; // don't send while a Bangla/IME composition is being confirmed
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const lastBotId = [...messages].reverse().find((m) => m.type === "bot")?.id;

  /* the small-height media query turns the card into a full-screen sheet on landscape phones too */
  const SHEET_SMALL = "[@media(max-height:520px)]";

  return (
    <div ref={rootRef} className="mtc-root print:hidden" data-mtc-theme={theme} data-no-drag>
      <style>{CSS}</style>

      {/* ───────── Launcher ───────── */}
      <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-[9000] sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-[max(1.5rem,env(safe-area-inset-right))]">
        {showTeaser && !isOpen && (
          <div className="absolute bottom-2 right-[4.6rem] w-max max-w-[min(230px,calc(100vw-7.5rem))] animate-[mtFadeUp_0.4s_ease-out] rounded-2xl rounded-br-sm border border-[color:var(--c-border)] bg-[color:var(--c-teaser)] py-2.5 pl-4 pr-8 text-[13px] font-medium text-[color:var(--c-text)] shadow-xl">
            {t("প্রশ্ন আছে? জিজ্ঞেস করুন 👋", "Got a question? Ask me 👋")}
            <button
              onClick={() => setShowTeaser(false)}
              className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[color:var(--c-faint)] hover:text-[color:var(--c-text)]"
              aria-label="Dismiss"
            >
              <svg className="h-3 w-3" {...iconProps}><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>
        )}

        <div className="relative">
          {!isOpen && (
            <span className="absolute -right-0.5 -top-0.5 z-10 flex h-4 w-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-[color:var(--c-dotborder)] bg-green-500"></span>
            </span>
          )}
          <button
            onClick={() => (isOpen ? closeChat() : openChat())}
            className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 via-violet-600 to-pink-500 text-[#ffffff] shadow-xl shadow-violet-500/40 outline-none transition-all duration-300 hover:scale-110 focus-visible:ring-4 focus-visible:ring-violet-300 active:scale-95 motion-reduce:transition-none sm:h-16 sm:w-16"
            title={isOpen ? "Close" : "Chat"}
            aria-label={isOpen ? "Close chat" : "Open chat assistant"}
            aria-expanded={isOpen}
          >
            <svg className={`absolute h-6 w-6 transition-all duration-300 sm:h-7 sm:w-7 ${isOpen ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`} {...iconProps}>
              <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.6-.8L3 21l1.9-5.4A8.4 8.4 0 1 1 21 11.5z" />
            </svg>
            <svg className={`absolute h-6 w-6 transition-all duration-300 sm:h-7 sm:w-7 ${isOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`} {...iconProps} strokeWidth={2.6}>
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* ───────── Chat window (phones: full-screen sheet · ≥640px: floating card) ───────── */}
      {mounted && (
        <div
          role="dialog"
          aria-label="MT Assistant chat"
          className={`mtc-sheet fixed left-0 right-0 top-[var(--mtc-top,0px)] z-[9000] flex h-[var(--mtc-h,100dvh)] w-full origin-bottom-right flex-col overflow-hidden border border-[color:var(--c-border)] bg-[color:var(--c-surface)] text-[color:var(--c-text)] transition-all duration-300 ease-out motion-reduce:transition-none sm:left-auto sm:right-[max(1.5rem,env(safe-area-inset-right))] sm:top-auto sm:bottom-[max(6.25rem,calc(env(safe-area-inset-bottom)+5.5rem))] sm:h-[min(640px,calc(100dvh-8.5rem))] sm:w-[400px] sm:max-w-[calc(100vw-2rem)] sm:rounded-3xl sm:shadow-[0_25px_70px_-15px_var(--c-shadow)] ${SHEET_SMALL}:left-0 ${SHEET_SMALL}:right-0 ${SHEET_SMALL}:top-[var(--mtc-top,0px)] ${SHEET_SMALL}:bottom-auto ${SHEET_SMALL}:h-[var(--mtc-h,100dvh)] ${SHEET_SMALL}:w-full ${SHEET_SMALL}:max-w-none ${SHEET_SMALL}:rounded-none ${
            isOpen ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-6 scale-95 opacity-0"
          }`}
        >
          {/* Header */}
          <div className="relative flex items-center gap-3 overflow-hidden bg-gradient-to-r from-blue-600 via-violet-600 to-pink-500 px-4 pb-3.5 pt-[max(0.875rem,env(safe-area-inset-top))] text-[#ffffff]">
            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#ffffff26] blur-xl" />
            <div className="relative shrink-0">
              <div className="rounded-xl ring-2 ring-[#ffffff66]"><Logo size={42} /></div>
              <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-300 opacity-75"></span>
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-violet-600 bg-green-400"></span>
              </span>
            </div>
            <div className="relative min-w-0 flex-1">
              <h4 className="truncate text-[15px] font-semibold tracking-wide">MT Assistant</h4>
              <p className="truncate text-xs text-[#ffffffcc]">{t("Md Moniruzzaman Tonoy-এর সহকারী", "Ask about Md Moniruzzaman Tonoy")}</p>
            </div>
            <div className="relative flex shrink-0 items-center gap-1.5">
              <button onClick={toggleLang} className="flex h-8 items-center rounded-full bg-[#ffffff33] px-2.5 text-[11px] font-bold transition hover:bg-[#ffffff4d]" aria-label="Switch language" title={t("Switch to English", "বাংলায় বদলান")}>
                {lang === "bn" ? "বাং" : "EN"}
              </button>
              <button onClick={clearChat} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ffffff33] transition hover:bg-[#ffffff4d]" aria-label="New chat" title={t("নতুন চ্যাট", "New chat")}>
                <svg className="h-4 w-4" {...iconProps}><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></svg>
              </button>
              <button onClick={closeChat} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ffffff33] transition hover:bg-[#ffffff4d]" aria-label="Close chat">
                <svg className="h-4 w-4" {...iconProps} strokeWidth={2.6}><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={bodyRef}
            role="log"
            aria-live="polite"
            className="mtc-log flex min-h-0 min-w-0 flex-1 flex-col gap-3.5 overflow-y-auto overflow-x-hidden overscroll-contain bg-[color:var(--c-surface2)] px-3.5 py-4 sm:px-4"
          >
            {messages.map((msg, index) => {
              const isUser = msg.type === "user";
              const showAvatar = !isUser && messages[index - 1]?.type !== "bot";
              return (
                <div key={msg.id} className={`flex w-full min-w-0 animate-[mtFadeUp_0.3s_ease-out] items-start gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
                  {!isUser && (showAvatar ? <Logo size={26} /> : <div className="w-[26px] shrink-0" />)}
                  <div className={`flex min-w-0 max-w-[calc(100%-34px)] flex-col ${isUser ? "items-end" : "items-start"}`}>
                    <div
                      className={`mtc-bubble min-w-0 max-w-full whitespace-pre-wrap break-words px-4 py-2.5 text-[13.5px] leading-relaxed shadow-sm [overflow-wrap:anywhere] ${
                        isUser
                          ? "rounded-2xl rounded-br-md bg-gradient-to-br from-blue-500 to-violet-600 text-[#ffffff]"
                          : "rounded-2xl rounded-bl-md border border-[color:var(--c-botborder)] bg-[color:var(--c-bot)] text-[color:var(--c-text)]"
                      }`}
                    >
                      {isUser ? msg.text : rich(msg.text)}
                    </div>

                    {!isUser && !!msg.actions?.length && (
                      <div className="mt-2 flex max-w-full flex-wrap gap-1.5">
                        {msg.actions.map((a) =>
                          a.href ? (
                            <a
                              key={a.label}
                              href={a.href}
                              target={a.href.startsWith("http") ? "_blank" : undefined}
                              rel="noopener noreferrer"
                              className={ACTION_CLASS}
                            >
                              {a.label} ↗
                            </a>
                          ) : (
                            <button key={a.label} onClick={() => a.scroll && scrollTo(a.scroll)} className={ACTION_CLASS}>
                              {a.label} ↗
                            </button>
                          )
                        )}
                      </div>
                    )}

                    <span className="mt-1 px-1 text-[10px] text-[color:var(--c-faint)]">{formatTime(msg.time)}</span>

                    {!isUser && msg.id === lastBotId && !isTyping && !!msg.suggestions?.length && (
                      <div className="mt-1.5 flex max-w-full flex-wrap gap-1.5">
                        {msg.suggestions.map((s) => (
                          <button
                            key={s}
                            onClick={() => sendMessage(s)}
                            className="max-w-full rounded-full border border-[color:var(--c-chipborder)] bg-[color:var(--c-chip)] px-3 py-1.5 text-left text-xs font-medium text-[color:var(--c-muted)] shadow-sm transition hover:-translate-y-0.5 hover:bg-[color:var(--c-chiphover)] hover:text-[color:var(--c-actiontext)]"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex animate-[mtFadeUp_0.25s_ease-out] items-start gap-2">
                <Logo size={26} />
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[color:var(--c-botborder)] bg-[color:var(--c-bot)] px-4 py-3.5 shadow-sm">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.3s]"></span>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.15s]"></span>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400"></span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-[color:var(--c-border)] bg-[color:var(--c-surface)] px-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
            <div className="flex items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  maxLength={MAX_LENGTH}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t("আপনার প্রশ্ন লিখুন…", "Type your question…")}
                  aria-label="Message"
                  enterKeyHint="send"
                  autoComplete="off"
                  disabled={isTyping}
                  className="w-full rounded-full border border-[color:var(--c-inputborder)] bg-[color:var(--c-input)] px-4 py-2.5 text-base text-[color:var(--c-text)] outline-none transition placeholder:text-[color:var(--c-faint)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/25 disabled:opacity-60 sm:text-sm"
                />
                {input.length > MAX_LENGTH - 60 && (
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[color:var(--c-faint)]">{input.length}/{MAX_LENGTH}</span>
                )}
              </div>
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isTyping}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 text-[#ffffff] shadow-md transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
                aria-label="Send message"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] text-[color:var(--c-faint)]">{t("পূর্ব-নির্ধারিত তথ্য থেকে উত্তর দেয় • AI নয়", "Answers from prepared info • not an AI model")}</p>
          </div>
        </div>
      )}
    </div>
  );
}