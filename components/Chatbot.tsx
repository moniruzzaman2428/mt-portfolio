// src/components/Chatbot.tsx

"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { getReply, quickReplies } from "../lib/chatknowlage";

interface Message {
  id: number;
  type: "user" | "bot";
  text: string;
  time: number;
}

type Theme = "light" | "dark";

const STORAGE_KEY = "mt-chatbot-v1";
const TEASER_KEY = "mt-chatbot-teaser";
const MAX_STORED = 60;
const MAX_LENGTH = 300;

const WELCOME_TEXT =
  "আসসালামু আলাইকুম! 👋\n\nআমি Md Moniruzzaman Tonoy।\nFull Stack Developer।\nআপনি কীভাবে সাহায্য পেতে চান?";


const THEME_ATTRS = ["data-theme", "data-mode", "data-color-scheme"];
const THEME_STORAGE_KEYS = ["theme", "color-theme", "mt-theme"];

const fromWord = (v?: string | null): Theme | null => {
  const s = v?.toLowerCase() ?? "";
  if (s.includes("dark")) return "dark";
  if (s.includes("light")) return "light";
  return null;
};

const luminanceOf = (css: string): number | null => {
  const m = css.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?/);
  if (!m) return null;
  const alpha = m[4] === undefined ? 1 : parseFloat(m[4]);
  if (alpha < 0.05) return null; // transparent — look further up
  return (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255;
};

const readSiteTheme = (): Theme => {
  const root = document.documentElement;
  const body = document.body;

  for (const el of [root, body]) {
    if (!el) continue;
    if (el.classList.contains("dark")) return "dark";
    if (el.classList.contains("light")) return "light";
    for (const attr of THEME_ATTRS) {
      const t = fromWord(el.getAttribute(attr));
      if (t) return t;
    }
  }

  const cs = fromWord(root.style.colorScheme);
  if (cs) return cs;

  try {
    for (const key of THEME_STORAGE_KEYS) {
      const t = fromWord(localStorage.getItem(key));
      if (t) return t;
    }
  } catch {}

  for (const el of [body, root]) {
    if (!el) continue;
    const lum = luminanceOf(getComputedStyle(el).backgroundColor);
    if (lum !== null) return lum < 0.5 ? "dark" : "light";
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

function useSiteTheme(): Theme {
  // সাইটের ডিফল্ট ডার্ক (#05060a) — তাই hydration-এর আগে ডার্ক ধরা হয়
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const sync = () => setTheme((prev) => {
      const next = readSiteTheme();
      return prev === next ? prev : next;
    });
    sync();

    const observer = new MutationObserver(sync);
    const opts = {
      attributes: true,
      attributeFilter: ["class", "style", ...THEME_ATTRS],
    };
    observer.observe(document.documentElement, opts);
    if (document.body) observer.observe(document.body, opts);

    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    mq?.addEventListener?.("change", sync);
    window.addEventListener("storage", sync);

    return () => {
      observer.disconnect();
      mq?.removeEventListener?.("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return theme;
}

/* ───────────────────────── helpers ───────────────────────── */

const loadMessages = (): Message[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const formatTime = (t: number) =>
  new Date(t).toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" });

const RICH_PATTERN =
  /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.-]+|(?:\+?88)?01[3-9]\d{2}[\s-]?\d{6}|\*\*[^*]+\*\*)/g;

function renderRich(text: string, isUser: boolean): ReactNode[] {
  const linkClass = isUser
    ? "underline underline-offset-2 break-words text-white"
    : "mt-link font-medium underline underline-offset-2 break-words";

  return text.split(RICH_PATTERN).map((part, i) => {
    if (!part) return null;
    if (/^https?:\/\//.test(part))
      return (
        <a key={i} href={part} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {part}
        </a>
      );
    if (/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(part))
      return (
        <a key={i} href={`mailto:${part}`} className={linkClass}>
          {part}
        </a>
      );
    if (/^(?:\+?88)?01[3-9]\d{2}[\s-]?\d{6}$/.test(part)) {
      const digits = part.replace(/[\s-]/g, "");
      const tel = digits.startsWith("+")
        ? digits
        : digits.startsWith("88")
        ? `+${digits}`
        : `+88${digits}`;
      return (
        <a key={i} href={`tel:${tel}`} className={linkClass}>
          {part}
        </a>
      );
    }
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return <span key={i}>{part}</span>;
  });
}

function BotAvatar({ size = "h-8 w-8", text = "text-[11px]" }: { size?: string; text?: string }) {
  return (
    <div
      className={`${size} ${text} mt-grad-avatar flex shrink-0 items-center justify-center rounded-full font-bold text-white shadow-sm`}
      aria-hidden
    >
      MT
    </div>
  );
}

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/* ───────────────────────── Speech Recognition ───────────────────────── */

const getSpeechRecognition = (): any => {
  if (typeof window === "undefined") return null;
  return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
};

/* ───────────────────────── component ───────────────────────── */

export default function Chatbot() {
  const theme = useSiteTheme();

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>(loadMessages);
  const [input, setInput] = useState<string>("");
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [showTeaser, setShowTeaser] = useState<boolean>(false);

  // Voice input states
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const idRef = useRef<number>(Date.now());
  const timers = useRef<number[]>([]);
  const closeTimer = useRef<number | undefined>(undefined);
  const recognitionRef = useRef<any>(null);

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  };
  const nextId = () => ++idRef.current;

  const openChat = () => {
    window.clearTimeout(closeTimer.current);
    setShowTeaser(false);
    setMounted(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setIsOpen(true)));
  };
  const closeChat = () => {
    setIsOpen(false);
    stopListening();
    closeTimer.current = window.setTimeout(() => setMounted(false), 320);
  };
  const toggleChat = () => (isOpen ? closeChat() : openChat());

  // Check speech support
  useEffect(() => {
    const SpeechRecognition = getSpeechRecognition();
    setSpeechSupported(!!SpeechRecognition);
  }, []);

  // Initialize recognition
  useEffect(() => {
    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "bn-BD";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setSpeechError(null);
    };

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript.trim());

      if (event.results[event.results.length - 1].isFinal) {
        const finalText = transcript.trim();
        if (finalText) {
          later(() => {
            sendMessage(finalText);
          }, 400);
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech recognition error:", event.error);
      setIsListening(false);

      if (event.error === "not-allowed") {
        setSpeechError("মাইক্রোফোনের অনুমতি দিন");
      } else if (event.error === "no-speech") {
        setSpeechError("কোনো কথা শোনা যায়নি");
      } else if (event.error === "network") {
        setSpeechError("নেটওয়ার্ক সমস্যা");
      } else {
        setSpeechError("ভয়েস ইনপুট ব্যর্থ");
      }

      later(() => setSpeechError(null), 3000);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch {}
    };
  }, []);

  const startListening = () => {
    if (!recognitionRef.current || isListening || isTyping) return;

    setSpeechError(null);
    setInput("");

    try {
      recognitionRef.current.lang = "bn-BD";
      recognitionRef.current.start();
    } catch (err) {
      console.error(err);
      setSpeechError("ভয়েস শুরু করা যায়নি");
      later(() => setSpeechError(null), 3000);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setIsListening(false);
  };

  const toggleListening = () => {
    if (isListening) stopListening();
    else startListening();
  };

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{ id: nextId(), type: "bot", text: WELCOME_TEXT, time: Date.now() }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, messages.length]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_STORED)));
    } catch {}
  }, [messages]);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 250);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && closeChat();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(TEASER_KEY) === "1";
    } catch {}
    if (seen) return;
    const show = window.setTimeout(() => {
      setShowTeaser(true);
      try {
        sessionStorage.setItem(TEASER_KEY, "1");
      } catch {}
    }, 4000);
    const hide = window.setTimeout(() => setShowTeaser(false), 14000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach(window.clearTimeout);
      window.clearTimeout(closeTimer.current);
      stopListening();
    },
    []
  );

  const sendMessage = (text: string) => {
    const userMessage = text.trim().slice(0, MAX_LENGTH);
    if (!userMessage || isTyping) return;

    stopListening();

    setMessages((prev) => [...prev, { id: nextId(), type: "user", text: userMessage, time: Date.now() }]);
    setInput("");
    setIsTyping(true);

    const reply = String(getReply(userMessage));
    const delay = Math.min(1500, 500 + reply.length * 6);

    later(() => {
      setMessages((prev) => [...prev, { id: nextId(), type: "bot", text: reply, time: Date.now() }]);
      setIsTyping(false);
    }, delay);
  };

  const clearChat = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    setIsTyping(false);
    setInput("");
    stopListening();
    setMessages([{ id: nextId(), type: "bot", text: WELCOME_TEXT, time: Date.now() }]);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const onlyWelcome = messages.length === 1;

  return (
    <div className="mt-chat" data-theme={theme}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
        @keyframes pulse-ring {
          0% { transform: scale(0.8); opacity: 0.8; }
          50% { transform: scale(1.2); opacity: 0.4; }
          100% { transform: scale(0.8); opacity: 0.8; }
        }

        /* ───── design tokens ─────
           accent রং বদলাতে সাইটের CSS-এ শুধু এই দুটো ভ্যারিয়েবল সেট করুন:
           --chat-accent (প্রধান) আর --chat-accent-2 (সেকেন্ডারি) */
        .mt-chat{
          display:contents;
          --mt-a1: var(--chat-accent, #06b6d4);
          --mt-a2: var(--chat-accent-2, #d946ef);
          --mt-amid: #0ea5e9;
        }
        .mt-chat[data-theme="light"]{
          color-scheme: light;
          --mt-bg: #ffffff;
          --mt-bg-soft: #f8fafc;
          --mt-surface: #ffffff;
          --mt-border: #e2e8f0;
          --mt-border-soft: #f1f5f9;
          --mt-text: #0f172a;
          --mt-text-2: #475569;
          --mt-muted: #94a3b8;
          --mt-chip: #f1f5f9;
          --mt-hover: #ecfeff;
          --mt-link: #0e7490;
          --mt-link-hover: #155e75;
          --mt-accent-text: #0e7490;
          --mt-scroll: #cbd5e1;
          --mt-win-shadow: 0 25px 70px -15px rgba(6,182,212,.35);
          --mt-body-from: #f8fafc;
          --mt-body-to: #ffffff;
        }
        .mt-chat[data-theme="dark"]{
          color-scheme: dark;
          --mt-bg: #090b11;
          --mt-bg-soft: #0d1018;
          --mt-surface: #141824;
          --mt-border: rgba(255,255,255,.10);
          --mt-border-soft: rgba(255,255,255,.07);
          --mt-text: #e8ebf4;
          --mt-text-2: #aab1c5;
          --mt-muted: #6f778c;
          --mt-chip: #141824;
          --mt-hover: #1a2030;
          --mt-link: #67e8f9;
          --mt-link-hover: #a5f3fc;
          --mt-accent-text: #67e8f9;
          --mt-scroll: #2a3040;
          --mt-win-shadow: 0 25px 70px -15px rgba(0,0,0,.75), 0 0 0 1px rgba(255,255,255,.04);
          --mt-body-from: #0b0e15;
          --mt-body-to: #05060a;
        }

        /* ───── surfaces ───── */
        .mt-win{
          background: var(--mt-bg);
          border: 1px solid var(--mt-border);
          box-shadow: var(--mt-win-shadow);
        }
        .mt-body{
          background: linear-gradient(to bottom, var(--mt-body-from), var(--mt-body-to));
          scrollbar-width: thin;
          scrollbar-color: var(--mt-scroll) transparent;
        }
        .mt-bar{
          background: var(--mt-bg);
          border-top: 1px solid var(--mt-border);
        }
        .mt-bar-soft{
          background: var(--mt-bg);
          border-top: 1px solid var(--mt-border-soft);
        }
        .mt-bubble-bot{
          background: var(--mt-surface);
          border: 1px solid var(--mt-border-soft);
          color: var(--mt-text);
        }
        .mt-time{ color: var(--mt-muted); }
        .mt-link{ color: var(--mt-link); }
        .mt-link:hover{ color: var(--mt-link-hover); }
        .mt-accent-text{ color: var(--mt-accent-text); }

        /* ───── gradients (accent-aware) ───── */
        .mt-grad-header{ background-image: linear-gradient(90deg, var(--mt-a1), var(--mt-amid), var(--mt-a2)); }
        .mt-grad-launcher{ background-image: linear-gradient(135deg, var(--mt-a1), var(--mt-amid), var(--mt-a2)); }
        .mt-grad-avatar{ background-image: linear-gradient(135deg, var(--mt-a1), var(--mt-a2)); }
        .mt-grad-user{ background-image: linear-gradient(135deg, var(--mt-a1), var(--mt-amid)); }

        /* ───── chips ───── */
        .mt-chip{
          background: var(--mt-chip);
          border: 1px solid var(--mt-border);
          color: var(--mt-text-2);
          transition: background-color .2s, border-color .2s, color .2s, transform .2s;
        }
        .mt-chip:hover:not(:disabled){
          background: var(--mt-hover);
          border-color: var(--mt-a1);
          color: var(--mt-accent-text);
        }
        .mt-chip-main{
          background: var(--mt-surface);
          border: 1px solid color-mix(in srgb, var(--mt-a1) 40%, var(--mt-border));
          color: var(--mt-accent-text);
          transition: background-color .2s, border-color .2s, transform .2s, box-shadow .2s;
        }
        .mt-chip-main:hover{
          background: var(--mt-hover);
          border-color: var(--mt-a1);
        }

        /* ───── input + mic ───── */
        .mt-input{
          background: var(--mt-bg-soft);
          border: 1px solid var(--mt-border);
          color: var(--mt-text);
          transition: background-color .2s, border-color .2s, box-shadow .2s;
        }
        .mt-input::placeholder{ color: var(--mt-muted); }
        .mt-input:focus{
          background: var(--mt-bg);
          border-color: var(--mt-a1);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--mt-a1) 22%, transparent);
        }
        .mt-mic{
          background: var(--mt-chip);
          border: 1px solid var(--mt-border);
          color: var(--mt-text-2);
        }
        .mt-mic:hover:not(:disabled){
          background: var(--mt-hover);
          color: var(--mt-accent-text);
        }

        /* ───── teaser + small buttons ───── */
        .mt-teaser{
          background: color-mix(in srgb, var(--mt-surface) 95%, transparent);
          border: 1px solid var(--mt-border);
          color: var(--mt-text);
        }
        .mt-x{ color: var(--mt-muted); }
        .mt-x:hover{ background: var(--mt-chip); color: var(--mt-text); }

        @media (prefers-reduced-motion: reduce){
          .mt-chip,.mt-chip-main,.mt-input{ transition:none; }
        }
      `}</style>

      {/* ───────── Floating launcher ───────── */}
      <div className="fixed bottom-5 right-5 z-[9999] sm:bottom-6 sm:right-6">
        {showTeaser && !isOpen && (
          <div className="mt-teaser absolute bottom-3 right-[4.75rem] w-max max-w-[220px] animate-[fadeUp_0.4s_ease-out] rounded-2xl rounded-br-sm py-2.5 pl-4 pr-8 text-[13px] font-medium shadow-xl backdrop-blur-sm">
            কোনো প্রশ্ন আছে? জিজ্ঞেস করুন 👋
            <button
              onClick={() => setShowTeaser(false)}
              className="mt-x absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full transition"
              aria-label="Dismiss"
            >
              <svg className="h-3 w-3" {...iconProps}>
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        <div className="relative">
          {!isOpen && (
            <span className="absolute -right-0.5 -top-0.5 z-10 flex h-4 w-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75"></span>
              <span
                className="relative inline-flex h-4 w-4 rounded-full border-2 bg-cyan-500"
                style={{ borderColor: "var(--mt-bg)" }}
              ></span>
            </span>
          )}

          <button
            onClick={toggleChat}
            className="mt-grad-launcher group relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full shadow-xl shadow-cyan-500/30 outline-none transition-all duration-300 hover:scale-110 hover:shadow-2xl focus-visible:ring-4 focus-visible:ring-cyan-300 active:scale-95 motion-reduce:transition-none"
            title={isOpen ? "বন্ধ করুন" : "চ্যাট করুন"}
            aria-label={isOpen ? "Close Chat" : "Open Chat"}
            aria-expanded={isOpen}
          >
            <span
              className={`absolute flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-cyan-600 shadow-sm transition-all duration-300 ${
                isOpen ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
              }`}
            >
              MT
            </span>
            <svg
              className={`absolute h-7 w-7 text-white transition-all duration-300 ${
                isOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
              }`}
              {...iconProps}
              strokeWidth={2.5}
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* ───────── Chat window ───────── */}
      {mounted && (
        <div
          role="dialog"
          aria-label="Md Moniruzzaman Tonoy chat"
          className={`mt-win fixed bottom-28 right-5 z-[9999] flex h-[min(600px,calc(100vh-8.5rem))] w-[390px] max-w-[calc(100vw-1.5rem)] origin-bottom-right flex-col overflow-hidden rounded-3xl transition-all duration-300 ease-out motion-reduce:transition-none sm:right-6 ${
            isOpen ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-6 scale-90 opacity-0"
          }`}
        >
          {/* Header */}
          <div className="mt-grad-header relative flex items-center gap-3 overflow-hidden px-5 py-4 text-white">
            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10 blur-xl" />
            <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-fuchsia-300/20 blur-xl" />

            <div className="relative shrink-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-lg font-bold text-cyan-600 shadow-md ring-2 ring-white/40">
                MT
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75"></span>
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-cyan-600 bg-cyan-400"></span>
              </span>
            </div>

            <div className="relative min-w-0 flex-1">
              <h4 className="truncate text-[15px] font-semibold tracking-wide">
                Md Moniruzzaman Tonoy
              </h4>
              <p className="mt-0.5 text-xs font-medium text-cyan-50/90">
                {isListening ? "🎤 শুনছি..." : "Full Stack Developer · Available"}
              </p>
            </div>

            <div className="relative flex items-center gap-1.5">
              <button
                onClick={clearChat}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30"
                aria-label="Clear chat"
                title="নতুন চ্যাট"
              >
                <svg className="h-4 w-4" {...iconProps}>
                  <path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 11v6M14 11v6" />
                </svg>
              </button>
              <button
                onClick={closeChat}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30"
                aria-label="Close Chat"
              >
                <svg className="h-4 w-4" {...iconProps} strokeWidth={2.5}>
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={bodyRef}
            role="log"
            aria-live="polite"
            className="mt-body flex flex-1 flex-col gap-3 overflow-y-auto p-4"
          >
            {messages.map((msg, index) => {
              const isUser = msg.type === "user";
              const showAvatar = !isUser && messages[index - 1]?.type !== "bot";
              return (
                <div
                  key={msg.id}
                  className={`flex animate-[fadeUp_0.3s_ease-out] items-end gap-2 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && (showAvatar ? <BotAvatar /> : <div className="w-8 shrink-0" />)}
                  <div className={`flex max-w-[82%] flex-col ${isUser ? "items-end" : "items-start"}`}>
                    <div
                      className={`whitespace-pre-wrap break-words px-4 py-2.5 text-[13.5px] leading-relaxed shadow-sm ${
                        isUser
                          ? "mt-grad-user rounded-2xl rounded-br-md text-white"
                          : "mt-bubble-bot rounded-2xl rounded-bl-md"
                      }`}
                    >
                      {renderRich(msg.text, isUser)}
                    </div>
                    <span className="mt-time mt-1 px-1 text-[10px]">{formatTime(msg.time)}</span>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex animate-[fadeUp_0.25s_ease-out] items-end gap-2">
                <BotAvatar />
                <div className="mt-bubble-bot flex items-center gap-1.5 rounded-2xl rounded-bl-md px-4 py-3.5 shadow-sm">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400 [animation-delay:-0.3s]"></span>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400 [animation-delay:-0.15s]"></span>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400"></span>
                </div>
              </div>
            )}

            {onlyWelcome && !isTyping && (
              <div className="flex flex-wrap gap-2 pl-10 pt-1">
                {quickReplies.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => sendMessage(opt)}
                    className="mt-chip-main rounded-full px-3.5 py-1.5 text-xs font-medium shadow-sm hover:-translate-y-0.5 hover:shadow"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Suggestion strip */}
          {!onlyWelcome && messages.length > 1 && (
            <div className="mt-bar-soft flex gap-2 overflow-x-auto px-3.5 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {quickReplies.map((opt) => (
                <button
                  key={opt}
                  onClick={() => sendMessage(opt)}
                  disabled={isTyping || isListening}
                  className="mt-chip shrink-0 rounded-full px-3 py-1 text-[11.5px] font-medium disabled:opacity-50"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {/* Input + Voice */}
          <div className="mt-bar px-3.5 py-3">
            {(speechError || isListening) && (
              <div className="mb-2 flex items-center justify-center gap-2 text-xs">
                {isListening ? (
                  <span className="mt-accent-text flex items-center gap-1.5 font-medium">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75"></span>
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-500"></span>
                    </span>
                    শুনছি... কথা বলুন
                  </span>
                ) : (
                  <span className="text-rose-500">{speechError}</span>
                )}
              </div>
            )}

            <div className="flex items-center gap-2">
              {speechSupported && (
                <button
                  onClick={toggleListening}
                  disabled={isTyping}
                  className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                    isListening
                      ? "scale-105 bg-rose-500 text-white shadow-lg shadow-rose-500/40"
                      : "mt-mic"
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                  aria-label={isListening ? "Stop listening" : "Start voice input"}
                  title={isListening ? "বন্ধ করুন" : "ভয়েস ইনপুট"}
                >
                  {isListening && (
                    <span className="absolute inset-0 rounded-full border-2 border-rose-400 animate-[pulse-ring_1.5s_ease-in-out_infinite]" />
                  )}
                  {isListening ? (
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="6" width="12" height="12" rx="1" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5" {...iconProps}>
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" y1="19" x2="12" y2="23" />
                      <line x1="8" y1="23" x2="16" y2="23" />
                    </svg>
                  )}
                </button>
              )}

              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  maxLength={MAX_LENGTH}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={isListening ? "কথা বলুন..." : "আপনার প্রশ্ন লিখুন..."}
                  aria-label="Message"
                  disabled={isTyping || isListening}
                  className="mt-input w-full rounded-full px-4 py-2.5 text-sm outline-none disabled:opacity-60"
                />
                {input.length > MAX_LENGTH - 60 && (
                  <span className="mt-time pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px]">
                    {input.length}/{MAX_LENGTH}
                  </span>
                )}
              </div>

              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isTyping || isListening}
                className="mt-grad-user flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-md transition hover:scale-105 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
                aria-label="Send Message"
              >
                <svg className="h-5 w-5 fill-white" viewBox="0 0 24 24">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}