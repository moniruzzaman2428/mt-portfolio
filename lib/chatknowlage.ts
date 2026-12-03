/*
 * ──────────────────────────────────────────────────────────────────────────────
 *  chatknowlage.ts — STANDALONE build (no other project files needed)
 *
 *  Drop-in replacement for the old chatknowlage.ts. It still exports
 *      getReply(text): string      and      quickReplies: string[]
 *  and adds the richer API used by the new Chatbot.tsx:
 *      createContext() · welcome() · reply() · quickRepliesFor()
 *
 *  ✏️  To change facts (phone, projects, skills …) edit the DATA block below.
 * ──────────────────────────────────────────────────────────────────────────────
 */

// ───────────────────────────── DATA (edit me) ─────────────────────────────
interface Site {
  name: string; firstName: string; lastName: string; jobTitle: string
  email: string; phone: string; whatsapp: string; location: string; timezone: string
  workingHours: string; freelance: string
  resume: { view: string; download: string }
  socials: { label: string; href: string; icon: string; handle: string }[]
  about: { title: string; text: string[]; quote: string; interests: string[] }
  skills: { name: string; icon: string; level: number; group: string }[]
  experience: { title: string; company: string; url?: string; period: string; location: string; text: string; tech: string[] }[]
  education: { title: string; institution: string; period: string; text: string }[]
  certificates: { name: string; issuer: string; year: string }[]
  languages: { name: string; level: string; value: number }[]
  services: { icon: string; title: string; text: string }[]
  projects: { title: string; text: string; live: string; source?: string; image?: string; tech: string[]; tag: string; launched: string; features: string[] }[]
}
interface Post { slug: string; title: string; excerpt: string; date: string; dateLabel: string; readTime: string; category: string; tags: string[] }

const SITE_URL = "https://md-moniruzzaman-tonoy.web.app"
const site: Site = {
  "name": "Md Moniruzzaman Tonoy",
  "firstName": "Md Moniruzzaman",
  "lastName": "Tonoy",
  "jobTitle": "Full Stack Developer",
  "email": "moniruzzaman2428@gmail.com",
  "phone": "+880 1618 160869",
  "whatsapp": "8801618160869",
  "location": "Kendua, Netrokona, Bangladesh",
  "timezone": "GMT+6 (Bangladesh Standard Time)",
  "workingHours": "9:00 AM – 6:00 PM (Sunday–Thursday)",
  "freelance": "Available",
  "resume": {
    "view": "https://drive.google.com/file/d/1hfl9l7i_Z5apg3KA0GW0LPy8XwIXJgjl/view",
    "download": "https://drive.google.com/uc?export=download&id=1hfl9l7i_Z5apg3KA0GW0LPy8XwIXJgjl"
  },
  "socials": [
    {
      "label": "GitHub",
      "href": "https://github.com/nur922184",
      "icon": "github",
      "handle": "@nur922184"
    },
    {
      "label": "LinkedIn",
      "href": "https://www.linkedin.com/in/md-moniruzzaman-tonoy-7bb52b285/",
      "icon": "linkedin",
      "handle": "Md Moniruzzaman"
    },
    {
      "label": "X (Twitter)",
      "href": "https://x.com/moniruzzaman_24",
      "icon": "twitter",
      "handle": "@moniruzzaman_24"
    },
    {
      "label": "Facebook",
      "href": "https://www.facebook.com/md.moniruzzaman.tonoy",
      "icon": "facebook",
      "handle": "md.moniruzzaman.tonoy"
    },
    {
      "label": "YouTube",
      "href": "https://www.youtube.com/@moniruzzamam2428",
      "icon": "youtube",
      "handle": "@moniruzzamam2428"
    },
    {
      "label": "DEV Community",
      "href": "https://dev.to/moniruzzaman2428",
      "icon": "dev",
      "handle": "moniruzzaman2428"
    },
    {
      "label": "WhatsApp",
      "href": "https://wa.me/8801618160869",
      "icon": "whatsapp",
      "handle": "+880 1618 160869"
    }
  ],
  "about": {
    "title": "Computer Specialist & Frontend Developer",
    "text": [
      "A dedicated professional with a passion for technology and problem-solving. With experience in computer operations and ongoing education in web development, I'm constantly expanding my skills to create innovative digital solutions.",
      "I believe in the power of technology to transform lives and businesses — from the first sketch to the final deploy, I focus on clarity, speed and a polished experience."
    ],
    "quote": "Technology is best when it brings people together. My goal is to create digital experiences that not only solve problems but also inspire and connect people.",
    "interests": [
      "Coding",
      "Technology",
      "Learning",
      "Open Source"
    ]
  },
  "skills": [
    {
      "name": "HTML5",
      "icon": "html5",
      "level": 95,
      "group": "Frontend"
    },
    {
      "name": "CSS3",
      "icon": "css3",
      "level": 90,
      "group": "Frontend"
    },
    {
      "name": "JavaScript",
      "icon": "javascript",
      "level": 88,
      "group": "Frontend"
    },
    {
      "name": "React.js",
      "icon": "react",
      "level": 85,
      "group": "Frontend"
    },
    {
      "name": "Redux Toolkit",
      "icon": "redux",
      "level": 80,
      "group": "Frontend"
    },
    {
      "name": "Next.js",
      "icon": "nextjs",
      "level": 75,
      "group": "Frontend"
    },
    {
      "name": "Tailwind CSS",
      "icon": "tailwind",
      "level": 85,
      "group": "Frontend"
    },
    {
      "name": "Bootstrap",
      "icon": "bootstrap",
      "level": 80,
      "group": "Frontend"
    },
    {
      "name": "Node.js",
      "icon": "nodejs",
      "level": 70,
      "group": "Backend"
    },
    {
      "name": "Express.js",
      "icon": "express",
      "level": 70,
      "group": "Backend"
    },
    {
      "name": "MongoDB",
      "icon": "mongodb",
      "level": 65,
      "group": "Backend"
    },
    {
      "name": "Firebase",
      "icon": "firebase",
      "level": 78,
      "group": "Backend"
    },
    {
      "name": "Git & GitHub",
      "icon": "github",
      "level": 75,
      "group": "Tools"
    },
    {
      "name": "Webpack",
      "icon": "webpack",
      "level": 65,
      "group": "Tools"
    },
    {
      "name": "Figma",
      "icon": "figma",
      "level": 70,
      "group": "Tools"
    },
    {
      "name": "Debugging",
      "icon": "bug",
      "level": 85,
      "group": "Tools"
    }
  ],
  "experience": [
    {
      "title": "Full Stack Developer",
      "company": "Programming Hero",
      "url": "https://www.programming-hero.com/",
      "period": "Jan 2024 – Present",
      "location": "Remote",
      "text": "Recently completed the course and an internship. I build web applications with React.js, Node.js, Express.js and MongoDB. During the internship I gained real-world experience in responsive web design, REST API integration and authentication, and worked on individual and team projects with a focus on performance optimization and deployment — improving both frontend and backend functionality.",
      "tech": [
        "React.js",
        "Node.js",
        "Express.js",
        "MongoDB",
        "REST API",
        "Authentication",
        "Performance Optimization",
        "Deployment"
      ]
    },
    {
      "title": "Microsoft Office Application Instructor",
      "company": "Open IT Institute",
      "period": "Jun 2021 – Present",
      "location": "Kendua, Netrokona",
      "text": "Level 1 Instructor, Executive Mentor and Graphics Designer. I teach Microsoft Office courses (Word, Excel, PowerPoint, Access) with hands-on training in office automation, data management and presentation design. As a graphics designer I work with Photoshop, Illustrator, InDesign and Canva on logo design, branding, banners, posters, social media and print/digital projects.",
      "tech": [
        "MS Word",
        "Excel",
        "PowerPoint",
        "Access",
        "Office Automation",
        "Photoshop",
        "Illustrator",
        "InDesign",
        "Canva"
      ]
    }
  ],
  "education": [
    {
      "title": "Higher Secondary Certificate (HSC)",
      "institution": "Kendua Government College",
      "period": "2025 – 2026",
      "text": "Science Group with focus on Mathematics and Computer Science. Currently completing higher secondary education."
    },
    {
      "title": "Secondary School Certificate (SSC)",
      "institution": "Kendua Joyhori Spri Government High School",
      "period": "2023 – 2024",
      "text": "Science Group with excellent academic performance."
    },
    {
      "title": "Web Design & Development",
      "institution": "Open IT Institute",
      "period": "2024 – Present",
      "text": "Comprehensive web development program focusing on modern technologies."
    }
  ],
  "certificates": [
    {
      "name": "Complete Web Development",
      "issuer": "Programming Hero",
      "year": "2024"
    },
    {
      "name": "React Developer Certificate",
      "issuer": "Online Platform",
      "year": "2024"
    },
    {
      "name": "Microsoft Office Specialist",
      "issuer": "Microsoft",
      "year": "2022"
    },
    {
      "name": "Graphic Design Fundamentals",
      "issuer": "Adobe",
      "year": "2023"
    }
  ],
  "languages": [
    {
      "name": "Bengali",
      "level": "Native",
      "value": 100
    },
    {
      "name": "English",
      "level": "Fluent",
      "value": 85
    },
    {
      "name": "Hindi",
      "level": "Conversational",
      "value": 65
    }
  ],
  "services": [
    {
      "icon": "code",
      "title": "Web Development",
      "text": "Fast, SEO-friendly websites and full-stack web apps with React, Next.js, Node.js and Firebase."
    },
    {
      "icon": "palette",
      "title": "UI/UX Design",
      "text": "Clean, intuitive interfaces with a strong visual identity — from Figma to production."
    },
    {
      "icon": "rocket",
      "title": "Frontend Solutions",
      "text": "Responsive, accessible and high-performance frontends with modern tooling and animation."
    },
    {
      "icon": "message",
      "title": "Consultation",
      "text": "Practical advice on architecture, performance, deployment and getting your idea online."
    }
  ],
  "projects": [
    {
      "title": "Winter Clothing Donation Platform",
      "text": "A comprehensive platform connecting donors with volunteers to assist vulnerable people during the winter season.",
      "live": "https://assignment-nine-4896f.web.app/",
      "image": "https://i.ibb.co.com/gwNZ04s/Screenshot-2024-11-28-085754.png",
      "tech": [
        "React",
        "Firebase",
        "Tailwind CSS",
        "Node.js",
        "Express",
        "Redux"
      ],
      "tag": "Charity · Full Stack",
      "launched": "March 2024",
      "features": [
        "Real-time synchronization of donation data",
        "Secure user authentication system",
        "Scalable database architecture"
      ]
    },
    {
      "title": "Gadget Heaven E-commerce",
      "text": "Modern e-commerce platform specializing in premium tech accessories with advanced shopping features.",
      "live": "https://magical-gumption-061d0e.netlify.app/",
      "source": "https://github.com/nur922184/gadget-heaven-accessories",
      "image": "https://i.ibb.co.com/bHP8G53/Screenshot-2024-11-28-091404.png",
      "tech": [
        "React",
        "Node.js",
        "MongoDB",
        "Express",
        "Redux",
        "Stripe"
      ],
      "tag": "E-commerce · Full Stack",
      "launched": "July 2024",
      "features": [
        "Payment gateway security implementation",
        "Performance optimization for large catalog",
        "Cart synchronization across devices"
      ]
    },
    {
      "title": "Lifelink Relationship Platform",
      "text": "Platform fostering meaningful connections through smart matching and community building.",
      "live": "https://my-final-project-36ab9.web.app/",
      "source": "https://github.com/nur922184/life-link-client",
      "tech": [
        "React",
        "Firebase",
        "Tailwind CSS",
        "Node.js",
        "Next.js",
        "TypeScript"
      ],
      "tag": "Social · Full Stack",
      "launched": "November 2024",
      "features": [
        "Matching algorithm development",
        "Real-time chat implementation",
        "User privacy and data security"
      ]
    },
    {
      "title": "CrowdFund Platform",
      "text": "Comprehensive crowdfunding solution empowering creators to bring innovative ideas to life.",
      "live": "https://my-assignment-ten-57a0d.web.app/",
      "source": "https://github.com/nur922184/crowd-funding-client-10",
      "image": "https://i.ibb.co.com/m9RctdG/Screenshot-2024-12-20-233742.png",
      "tech": [
        "React",
        "Node.js",
        "MongoDB",
        "Express",
        "Stripe",
        "Redux"
      ],
      "tag": "Crowdfunding · Full Stack",
      "launched": "March 2025",
      "features": [
        "Payment system compliance and security",
        "Campaign verification process",
        "Real-time funding updates"
      ]
    }
  ]
}
const posts: Post[] = [
  {
    "slug": "getting-started-with-react-hooks",
    "title": "Getting Started with React Hooks",
    "excerpt": "Master React Hooks to simplify functional components and manage state effectively.",
    "date": "2024-03-15",
    "dateLabel": "March 15, 2024",
    "readTime": "5 min",
    "category": "react",
    "tags": [
      "react",
      "hooks",
      "frontend",
      "javascript"
    ]
  },
  {
    "slug": "mastering-tailwind-css",
    "title": "Mastering Tailwind CSS",
    "excerpt": "Build stunning UIs faster with Tailwind's utility-first approach and advanced features.",
    "date": "2024-04-02",
    "dateLabel": "April 2, 2024",
    "readTime": "7 min",
    "category": "css",
    "tags": [
      "tailwind",
      "css",
      "styling",
      "frontend"
    ]
  },
  {
    "slug": "node-js-best-practices",
    "title": "Node.js Best Practices",
    "excerpt": "Build scalable and maintainable Node.js applications with industry-proven patterns.",
    "date": "2024-04-18",
    "dateLabel": "April 18, 2024",
    "readTime": "10 min",
    "category": "node",
    "tags": [
      "nodejs",
      "backend",
      "javascript",
      "server"
    ]
  },
  {
    "slug": "responsive-design-principles",
    "title": "Responsive Design Principles",
    "excerpt": "Create flawless experiences across all devices with modern responsive techniques.",
    "date": "2024-05-05",
    "dateLabel": "May 5, 2024",
    "readTime": "6 min",
    "category": "web",
    "tags": [
      "responsive",
      "design",
      "mobile",
      "ui"
    ]
  },
  {
    "slug": "introduction-to-mongodb",
    "title": "Introduction to MongoDB",
    "excerpt": "Get started with MongoDB, the flexible NoSQL database for modern applications.",
    "date": "2024-05-22",
    "dateLabel": "May 22, 2024",
    "readTime": "8 min",
    "category": "database",
    "tags": [
      "mongodb",
      "database",
      "nosql",
      "backend"
    ]
  },
  {
    "slug": "javascript-es6-plus-features",
    "title": "JavaScript ES6+ Features",
    "excerpt": "Supercharge your JavaScript with modern ES6+ syntax and features.",
    "date": "2024-06-10",
    "dateLabel": "June 10, 2024",
    "readTime": "9 min",
    "category": "javascript",
    "tags": [
      "javascript",
      "es6",
      "modernjs",
      "frontend"
    ]
  }
]
// ─────────────────────────────── END DATA ────────────────────────────────

/** Turn off site-specific commands (dark mode, colors, sound) when the bot is used outside the MT portfolio. */
export const FEATURES = { siteCommands: false }

/* ═════════════════════════ types ═════════════════════════ */

export type Lang = "bn" | "en"
export type LangPref = "auto" | Lang

export interface Action {
  label: string
  href?: string // opens a link (mailto:, tel:, https:)
  scroll?: string // scrolls to a section on the home page, e.g. "#skills"
}
/** Things the chat can do on the page. */
export type Command = "theme:dark" | "theme:light" | "palette:next" | "sound:on" | "sound:off" | `scroll:${string}`

export interface Reply {
  text: string
  suggestions: string[]
  actions: Action[]
  commands: Command[]
  intent: string
  confidence: number
}
export interface Context {
  lang: Lang
  pref: LangPref
  lastIntent?: string
  name?: string
  turns: number
  fallbacks: number
}

interface Ans {
  text: string
  suggestions?: string[]
  actions?: Action[]
  commands?: Command[]
}
interface BuildCtx {
  lang: Lang
  L: (bn: string, en: string) => string
  matched: string[]
  query: string
  ctx: Context
}
interface Intent {
  id: string
  label: { bn: string; en: string }
  phrases: string[]
  weak?: string[]
  priority?: number
  build: (c: BuildCtx) => Ans
  more?: (c: BuildCtx) => Ans
}

/* ═════════════════════════ small helpers ═════════════════════════ */

const BN_DIGITS = "০১২৩৪৫৬৭৮৯"
const toBn = (n: number | string) => String(n).replace(/\d/g, (d) => BN_DIGITS[+d])
const hasBangla = (s: string) => /[\u0980-\u09FF]/.test(s)
const enc = encodeURIComponent
const link = (path: string) => `${SITE_URL}${path}`

/** Current date/time in Bangladesh (Asia/Dhaka). */
function dhaka() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka", year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", minute: "numeric", hour12: false, weekday: "short",
  }).formatToParts(new Date())
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "0"
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  return {
    y: +g("year"), m: +g("month"), d: +g("day"),
    hour: +g("hour") % 24, minute: +g("minute"), dow: days.indexOf(g("weekday")),
  }
}

const BIRTH = { y: 2007, m: 5, d: 7 }
function ageNow() {
  const n = dhaka()
  let a = n.y - BIRTH.y
  if (n.m < BIRTH.m || (n.m === BIRTH.m && n.d < BIRTH.d)) a--
  return a
}
/** Whole years since Open IT Institute (Jun 2021). */
function yearsTeaching() {
  const n = dhaka()
  return Math.max(0, n.y - 2021 - (n.m < 6 ? 1 : 0))
}
function workStatus() {
  const n = dhaka()
  const open = n.dow >= 0 && n.dow <= 4 && n.hour >= 9 && n.hour < 18
  return open
}

const level = (v: number, lang: Lang) =>
  v >= 90 ? (lang === "bn" ? "এক্সপার্ট" : "Expert")
  : v >= 80 ? (lang === "bn" ? "অ্যাডভান্সড" : "Advanced")
  : v >= 70 ? (lang === "bn" ? "দক্ষ" : "Proficient")
  : lang === "bn" ? "মধ্যম" : "Intermediate"

const bullets = (items: string[]) => items.map((i) => `• ${i}`).join("\n")
const mailto = (subject: string, body = "") =>
  `mailto:${site.email}?subject=${enc(subject)}${body ? `&body=${enc(body)}` : ""}`
const waLink = (text?: string) => `https://wa.me/${site.whatsapp}${text ? `?text=${enc(text)}` : ""}`

/* ═════════════════════════ extra projects (not on the website yet) ═════════════════════════ */

const EXTRA_PROJECTS = [
  {
    key: "heart-gift",
    title: "Heart Gift",
    tag: "Interactive Digital Gift",
    text: {
      bn: "অ্যানিমেশনসহ ইন্টারেক্টিভ ডিজিটাল গিফটিং প্ল্যাটফর্ম।",
      en: "An interactive digital gifting experience with animations.",
    },
    live: "https://particle-heart-taupe.vercel.app/",
    aliases: ["heart gift", "হার্ট গিফট", "particle heart", "digital gift", "ডিজিটাল গিফট"],
  },
  {
    key: "open-it-website",
    title: "Open IT Institute Website",
    tag: "Educational Website",
    text: {
      bn: "React + Tailwind + Firebase দিয়ে তৈরি আধুনিক শিক্ষা-প্রতিষ্ঠানের ওয়েবসাইট — কোর্স, ভর্তি ও অ্যাডমিন ওয়ার্কফ্লো সহ।",
      en: "A modern institute website built with React + Tailwind + Firebase — courses, admissions and admin workflows.",
    },
    live: "https://openitinstitute-c8d2d.web.app",
    aliases: ["open it institute website", "open it website", "institute website", "ইনস্টিটিউট ওয়েবসাইট", "ওপেন আইটি ওয়েবসাইট"],
  },
  {
    key: "openit-ai",
    title: "OpenIT AI",
    tag: "AI Project",
    text: {
      bn: "কনভার্সেশনাল AI ও প্র্যাকটিক্যাল AI সলিউশন নিয়ে তার আগ্রহের প্রতিফলন — বিস্তারিত শিগগিরই আসছে।",
      en: "An AI-focused project reflecting his interest in conversational interfaces — details coming soon.",
    },
    live: "",
    aliases: ["openit ai", "open it ai", "openit এআই", "ওপেনআইটি এআই", "ওপেন আইটি এআই"],
  },
]

/* ═════════════════════════ aliases ═════════════════════════ */

const SKILL_ALIASES: Record<string, string[]> = {
  "HTML5": ["html", "html5", "এইচটিএমএল"],
  "CSS3": ["css", "css3", "সিএসএস"],
  "JavaScript": ["javascript", "js", "es6", "জাভাস্ক্রিপ্ট", "জাভাস্ক্রীপ্ট", "জাভা স্ক্রিপ্ট"],
  "React.js": ["react", "reactjs", "react js", "রিঅ্যাক্ট", "রিয়্যাক্ট", "রিয়েক্ট", "রিএক্ট"],
  "Redux Toolkit": ["redux", "রিডাক্স"],
  "Next.js": ["next", "nextjs", "next js", "নেক্সট", "নেক্সটজেএস"],
  "Tailwind CSS": ["tailwind", "টেইলউইন্ড", "টেলউইন্ড"],
  "Bootstrap": ["bootstrap", "বুটস্ট্র্যাপ", "বুটস্ট্রাপ"],
  "Node.js": ["node", "nodejs", "node js", "নোড", "নোডজেএস"],
  "Express.js": ["express", "expressjs", "এক্সপ্রেস"],
  "MongoDB": ["mongo", "mongodb", "মঙ্গোডিবি", "মংগোডিবি", "মঙ্গো"],
  "Firebase": ["firebase", "ফায়ারবেস"],
  "Git & GitHub": ["git", "github", "গিট", "গিটহাব"],
  "Webpack": ["webpack", "ওয়েবপ্যাক"],
  "Figma": ["figma", "ফিগমা"],
  "Debugging": ["debug", "debugging", "ডিবাগ", "ডিবাগিং"],
}

/** Technologies that are NOT on his published skill list — answered honestly. */
const UNKNOWN_TECH = [
  "python", "django", "flask", "php", "laravel", "java", "spring", "c++", "c#", "dotnet", "ruby", "rails", "swift", "kotlin",
  "flutter", "dart", "react native", "angular", "vue", "svelte", "wordpress", "wp", "shopify", "mysql", "postgres", "postgresql",
  "sql", "docker", "kubernetes", "aws", "azure", "graphql", "typescript", "golang", "rust", "unity", "machine learning",
  "পাইথন", "জাভা", "পিএইচপি", "লারাভেল", "ফ্লাটার", "ওয়ার্ডপ্রেস", "টাইপস্ক্রিপ্ট", "মাইএসকিউএল", "ডকার",
]

const PROJECT_ALIASES: Record<string, string[]> = {
  "Winter Clothing Donation Platform": ["winter clothing donation", "winter clothing", "winter donation", "clothing donation", "শীতবস্ত্র", "শীতের কাপড়", "শীত বস্ত্র", "ডোনেশন প্ল্যাটফর্ম"],
  "Gadget Heaven E-commerce": ["gadget heaven", "gadget", "গ্যাজেট হেভেন", "গ্যাজেট", "ecommerce", "e commerce", "ই কমার্স", "ইকমার্স", "ই-কমার্স"],
  "Lifelink Relationship Platform": ["lifelink", "life link", "লাইফলিংক", "লাইফ লিংক", "matchmaking", "matrimony", "biodata", "বায়োডাটা", "ম্যাট্রিমনি"],
  "CrowdFund Platform": ["crowdfund", "crowd fund", "crowdfunding", "ক্রাউডফান্ড", "ক্রাউড ফান্ড", "ক্রাউডফান্ডিং"],
}

const BLOG_ALIASES: Record<string, string[]> = {
  "getting-started-with-react-hooks": ["react hooks", "getting started with react hooks", "হুকস", "রিঅ্যাক্ট হুকস"],
  "mastering-tailwind-css": ["mastering tailwind css", "tailwind css article", "tailwind css blog", "tailwind css post", "mastering tailwind"],
  "node-js-best-practices": ["nodejs best practices", "node best practices", "best practices"],
  "responsive-design-principles": ["responsive design principles", "responsive design", "রেসপনসিভ ডিজাইন"],
  "introduction-to-mongodb": ["introduction to mongodb", "mongodb introduction", "mongodb intro"],
  "javascript-es6-plus-features": ["javascript es6 features", "es6 features", "es6 plus", "javascript features"],
}

const SECTIONS: { id: string; words: string[]; label: { bn: string; en: string } }[] = [
  { id: "#home", words: ["home", "হোম", "top", "শুরু"], label: { bn: "হোম", en: "Home" } },
  { id: "#about", words: ["about", "আমার সম্পর্কে", "পরিচয়", "পরিচিতি"], label: { bn: "পরিচয়", en: "About" } },
  { id: "#skills", words: ["skills", "skill", "স্কিল"], label: { bn: "স্কিলস", en: "Skills" } },
  { id: "#experience", words: ["experience", "education", "অভিজ্ঞতা", "শিক্ষা"], label: { bn: "অভিজ্ঞতা", en: "Experience" } },
  { id: "#work", words: ["work", "projects", "project", "প্রজেক্ট", "কাজ"], label: { bn: "প্রজেক্ট", en: "Projects" } },
  { id: "#blog", words: ["blog", "ব্লগ"], label: { bn: "ব্লগ", en: "Blog" } },
  { id: "#contact", words: ["contact", "যোগাযোগ"], label: { bn: "যোগাযোগ", en: "Contact" } },
]

/* ═════════════════════════ suggestion labels (each routes back to its intent) ═════════════════════════ */

const S = (l: (bn: string, en: string) => string) => ({
  about: l("তনয় কে?", "Who is Tonoy?"),
  skills: l("স্কিলস", "Skills"),
  projects: l("প্রজেক্টসমূহ", "Projects"),
  experience: l("অভিজ্ঞতা", "Experience"),
  education: l("শিক্ষা", "Education"),
  contact: l("যোগাযোগ", "Contact"),
  resume: l("রেজিউমে", "Resume"),
  services: l("সার্ভিস", "Services"),
  hire: l("ফ্রিল্যান্স কাজ", "Hire for freelance"),
  blog: l("ব্লগ", "Blog"),
  social: l("সোশ্যাল লিংক", "Social links"),
  frontend: "Frontend",
  backend: "Backend",
  hours: l("কাজের সময়", "Working hours"),
  site: l("এই সাইট কীভাবে বানানো?", "How is this site built?"),
  pricing: l("খরচ কত?", "Pricing"),
  help: l("সাহায্য", "Help"),
  portfolio: l("পোর্টফোলিও", "Portfolio"),
  more: l("আরও বলুন", "Tell me more"),
  design: l("ডিজাইন", "Design"),
})

export const quickRepliesFor = (lang: Lang) => {
  const s = S((bn, en) => (lang === "bn" ? bn : en))
  return [s.about, s.skills, s.projects, s.experience, s.contact, s.resume]
}
export const quickReplies = quickRepliesFor("bn")

/* ═════════════════════════ intents ═════════════════════════ */

const INTENTS: Intent[] = []
const add = (i: Intent) => INTENTS.push(i)

const projectList = () => [
  ...site.projects.map((p) => ({ title: p.title, tag: p.tag, live: p.live, source: p.source })),
  ...EXTRA_PROJECTS.map((p) => ({ title: p.title, tag: p.tag, live: p.live, source: undefined as string | undefined })),
]

/* ── conversation basics ── */
add({
  id: "greeting",
  label: { bn: "শুভেচ্ছা", en: "Greeting" },
  phrases: ["হ্যালো", "হাই", "hello", "hi", "hey", "হেই", "সালাম", "আসসালামু আলাইকুম", "আসসালামু", "assalamu alaikum", "assalamu", "salam", "নমস্কার", "শুভ সকাল", "শুভ সন্ধ্যা", "শুভ বিকাল", "good morning", "good evening", "good afternoon", "হ্যাঁলো", "হ্যালও"],
  priority: 0.5,
  build: ({ L, ctx }) => {
    const h = dhaka().hour
    const bn = h < 5 ? "শুভ রাত্রি" : h < 12 ? "শুভ সকাল" : h < 17 ? "শুভ অপরাহ্ন" : h < 20 ? "শুভ সন্ধ্যা" : "শুভ রাত্রি"
    const en = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"
    const s = S(L)
    return {
      text: L(
        `আসসালামু আলাইকুম${ctx.name ? `, ${ctx.name}` : ""}! 👋 (${bn})\n\nআমি **${site.name}**-এর Virtual Assistant। তার স্কিল, প্রজেক্ট, অভিজ্ঞতা বা যোগাযোগ — যা জানতে চান জিজ্ঞাসা করুন।`,
        `Hello${ctx.name ? `, ${ctx.name}` : ""}! 👋 (${en})\n\nI'm the virtual assistant of **${site.name}**. Ask me about his skills, projects, experience or how to reach him.`,
      ),
      suggestions: [s.about, s.skills, s.projects, s.contact],
    }
  },
})

add({
  id: "how_are_you",
  label: { bn: "কেমন আছেন", en: "How are you" },
  phrases: ["কেমন আছেন", "কেমন আছো", "কেমন আছ", "কি খবর", "কী খবর", "how are you", "how r u", "whats up", "what s up", "kemon achen", "kemon acho"],
  build: ({ L }) => {
    const s = S(L)
    return {
      text: L("আলহামদুলিল্লাহ, ভালো আছি! 😊 আপনি কেমন আছেন? Tonoy সম্পর্কে কী জানতে চান?", "I'm doing great, thanks for asking! 😊 What would you like to know about Tonoy?"),
      suggestions: [s.about, s.skills, s.projects],
    }
  },
})

add({
  id: "identity_bot",
  label: { bn: "বট পরিচয়", en: "About the bot" },
  phrases: ["তুমি কে", "আপনি কে", "তুই কে", "who are you", "what are you", "তুমি কি রোবট", "আপনি কি রোবট", "are you a bot", "are you ai", "are you chatgpt", "তোমার নাম", "আপনার নাম কি", "আপনার নাম কী", "your name", "tumi ke", "apni ke"],
  priority: 1,
  build: ({ L }) => {
    const s = S(L)
    return {
      text: L(
        `🤖 আমি **MT Assistant** — ${site.name}-এর পোর্টফোলিওর Virtual Assistant।\n\nআমি যা পারি:\n${bullets(["স্কিল, প্রজেক্ট, অভিজ্ঞতা ও শিক্ষা সম্পর্কে বলা", "ব্লগ, রেজিউমে ও সোশ্যাল লিংক দেওয়া", "যোগাযোগ ও কাজের সময় জানানো", FEATURES.siteCommands ? "সাইটের ডার্ক/লাইট মোড বা সেকশনে নিয়ে যাওয়া" : "সাইটের সেকশনে নিয়ে যাওয়া"])}\n\nℹ️ আমি আগে থেকে সাজানো তথ্য থেকে উত্তর দিই (কোনো বাইরের AI নয়)। যা জানি না, সেটা সরাসরি Tonoy-কে জিজ্ঞাসা করার পথ দেখিয়ে দিই।`,
        `🤖 I'm **MT Assistant**, the virtual assistant on ${site.name}'s portfolio.\n\nI can:\n${bullets(["Tell you about his skills, projects, experience and education", "Share his blog, résumé and social links", "Help you get in touch and tell you his working hours", FEATURES.siteCommands ? "Switch dark/light mode or jump to a section of this site" : "Jump to a section of this site"])}\n\nℹ️ I answer from prepared information (not an external AI). If I don't know something, I'll point you to the quickest way to ask Tonoy directly.`,
      ),
      suggestions: [s.about, s.help, s.contact],
    }
  },
})

add({
  id: "help",
  label: { bn: "সাহায্য", en: "Help" },
  phrases: ["help", "হেল্প", "সাহায্য", "কি কি জানো", "কি কি জিজ্ঞেস", "কী কী জিজ্ঞেস", "what can you do", "what can i ask", "menu", "মেনু", "options", "commands", "কমান্ড", "কি কি পারো"],
  priority: 0.5,
  build: ({ L }) => {
    const s = S(L)
    return {
      text: L(
        `💡 **আপনি যা জিজ্ঞাসা করতে পারেন:**\n\n${bullets([
          "**তনয় কে?** — সংক্ষিপ্ত পরিচয়",
          "**স্কিলস** — বা কোনো নির্দিষ্ট স্কিল, যেমন “React জানেন?”",
          "**প্রজেক্টসমূহ** — বা “Gadget Heaven সম্পর্কে বলুন”",
          "**অভিজ্ঞতা / শিক্ষা / সার্টিফিকেট**",
          "**ব্লগ, রেজিউমে, সোশ্যাল লিংক**",
          "**ফ্রিল্যান্স কাজ / খরচ / কাজের সময়**",
          "**যোগাযোগ** — ফোন, ইমেইল, WhatsApp",
        ])}${FEATURES.siteCommands ? "\n\n🎛️ **কমান্ড:** “ডার্ক মোড”, “লাইট মোড”, “রং বদলাও”, “সাউন্ড বন্ধ”, “স্কিলস সেকশনে নিয়ে যাও”" : ""}`,
        `💡 **Things you can ask:**\n\n${bullets([
          "**Who is Tonoy?** — a quick introduction",
          "**Skills** — or a specific one, e.g. “Does he know React?”",
          "**Projects** — or “Tell me about Gadget Heaven”",
          "**Experience / Education / Certificates**",
          "**Blog, résumé, social links**",
          "**Freelance work / pricing / working hours**",
          "**Contact** — phone, email, WhatsApp",
        ])}${FEATURES.siteCommands ? "\n\n🎛️ **Commands:** “dark mode”, “light mode”, “change color”, “mute sound”, “take me to skills”" : ""}`,
      ),
      suggestions: [s.about, s.skills, s.projects, s.contact],
    }
  },
})

add({
  id: "thanks",
  label: { bn: "ধন্যবাদ", en: "Thanks" },
  phrases: ["ধন্যবাদ", "থ্যাংকস", "থ্যাঙ্কস", "থ্যাংক ইউ", "thanks", "thank you", "thx", "thankyou", "শুকরিয়া", "জাযাকাল্লাহ", "জাজাকাল্লাহ", "awesome", "great", "nice", "good job", "well done", "চমৎকার", "দারুণ", "দারুন", "অসাধারণ", "dhonnobad", "dhonyobad"],
  priority: 0.3,
  build: ({ L }) => {
    const s = S(L)
    return { text: L("আপনাকেও ধন্যবাদ! 😊 আর কিছু জানতে চাইলে বলুন।", "You're welcome! 😊 Let me know if there's anything else you'd like to know."), suggestions: [s.projects, s.contact, s.resume] }
  },
})

add({
  id: "bye",
  label: { bn: "বিদায়", en: "Bye" },
  phrases: ["বাই", "bye", "goodbye", "good bye", "আল্লাহ হাফেজ", "খোদা হাফেজ", "see you", "পরে কথা হবে", "চলি", "take care"],
  build: ({ L }) => ({
    text: L("আল্লাহ হাফেজ! 👋 শুভ কামনা রইল। যেকোনো সময় ফিরে আসবেন।", "Goodbye! 👋 Take care — come back anytime."),
    suggestions: [],
  }),
})

/* ── about the person ── */
add({
  id: "about_person",
  label: { bn: "পরিচয়", en: "About" },
  phrases: ["তনয় কে", "তনয় সম্পর্কে", "who is tonoy", "who is he", "who is moniruzzaman", "who is md moniruzzaman", "পরিচয় দাও", "পরিচয় দিন", "introduce him", "introduce yourself", "about him", "about tonoy", "tell me about him", "tell me about tonoy", "কে এই", "কে উনি", "উনি কে", "তার সম্পর্কে", "তাঁর সম্পর্কে", "ওর সম্পর্কে", "bio", "biography", "জীবনী", "পরিচিতি", "introduction"],
  weak: ["tonoy", "moniruzzaman", "তনয়", "মনিরুজ্জামান", "about", "সম্পর্কে"],
  build: ({ L }) => {
    const s = S(L)
    return {
      text: L(
        `👨‍💻 **${site.name}**\n${site.jobTitle} · Computer Specialist\n\n📍 ${site.location}\n🎂 বয়স ${toBn(ageNow())} বছর\n\n${site.about.text[0]}\n\n✨ _“${site.about.quote}”_`,
        `👨‍💻 **${site.name}**\n${site.jobTitle} · Computer Specialist\n\n📍 ${site.location}\n🎂 Age ${ageNow()}\n\n${site.about.text[0]}\n\n✨ _“${site.about.quote}”_`,
      ),
      suggestions: [s.skills, s.projects, s.experience, s.contact],
      actions: [{ label: L("পরিচয় সেকশন", "About section"), scroll: "#about" }],
    }
  },
  more: ({ L }) => ({
    text: L(
      `আরও কিছু তথ্য:\n\n${bullets([`শখ: ${site.about.interests.join(", ")}`, `ভাষা: ${site.languages.map((x) => x.name).join(", ")}`, `বর্তমানে: ${site.experience.map((e) => e.company).join(" ও ")}-এ কাজ করছেন`, `ফ্রিল্যান্স: ${site.freelance}`])}`,
      `A bit more:\n\n${bullets([`Interests: ${site.about.interests.join(", ")}`, `Languages: ${site.languages.map((x) => x.name).join(", ")}`, `Currently at: ${site.experience.map((e) => e.company).join(" & ")}`, `Freelance: ${site.freelance}`])}`,
    ),
    suggestions: [S(L).experience, S(L).education, S(L).contact],
  }),
})

add({
  id: "age",
  label: { bn: "বয়স", en: "Age" },
  phrases: ["বয়স", "জন্ম", "জন্মদিন", "জন্মতারিখ", "birth", "birthday", "birthdate", "age", "how old", "কত বছর", "boyosh", "jonmo"],
  build: ({ L }) => ({
    text: L(`🎂 জন্ম তারিখ: **০৭ মে ২০০৭** — বর্তমান বয়স **${toBn(ageNow())} বছর**।`, `🎂 Born on **7 May 2007** — currently **${ageNow()} years old**.`),
    suggestions: [S(L).about, S(L).education],
  }),
})

add({
  id: "location",
  label: { bn: "লোকেশন", en: "Location" },
  phrases: ["ঠিকানা", "লোকেশন", "location", "address", "কোথায় থাকে", "কোথায় থাকেন", "কোথায় বাড়ি", "where does he live", "where is he from", "where are you from", "where is he based", "কোন জেলা", "কোথাকার", "kothay thake", "kothay thaken"],
  weak: ["কেন্দুয়া", "নেত্রকোনা", "kendua", "netrokona", "bangladesh", "বাংলাদেশ", "বাসা"],
  build: ({ L }) => ({
    text: L(`📍 **অবস্থান:**\n${site.location}\n\n🕒 টাইমজোন: ${site.timezone}`, `📍 **Location:**\n${site.location}\n\n🕒 Timezone: ${site.timezone}`),
    suggestions: [S(L).contact, S(L).hours],
  }),
})

/* ── skills ── */
add({
  id: "skills",
  label: { bn: "স্কিলস", en: "Skills" },
  phrases: ["স্কিল", "skill", "skills", "কি জানে", "কী জানে", "কি জানেন", "কী জানেন", "টেকনোলজি", "technology", "technologies", "tech stack", "techstack", "stack", "expertise", "দক্ষতা", "what can he do", "কি কি পারে", "কি কি পারেন", "কী কী পারেন", "প্রযুক্তি", "ki ki jane", "capabilities"],
  priority: 0.3,
  build: ({ L }) => {
    const s = S(L)
    const g = (n: string) => site.skills.filter((x) => x.group === n).map((x) => x.name).join(", ")
    return {
      text: L(
        `🛠️ **টেকনিক্যাল স্কিলস**\n\n🎨 **Frontend:** ${g("Frontend")}\n\n⚙️ **Backend:** ${g("Backend")}\n\n🧰 **Tools:** ${g("Tools")}\n\n🎓 **অন্যান্য:** Microsoft Office, Photoshop, Illustrator, Canva`,
        `🛠️ **Technical skills**\n\n🎨 **Frontend:** ${g("Frontend")}\n\n⚙️ **Backend:** ${g("Backend")}\n\n🧰 **Tools:** ${g("Tools")}\n\n🎓 **Also:** Microsoft Office, Photoshop, Illustrator, Canva`,
      ),
      suggestions: [s.frontend, s.backend, s.projects, s.design],
      actions: [{ label: L("৩D স্কিল গ্লোব দেখুন", "Open the 3D skill globe"), scroll: "#skills" }],
    }
  },
  more: ({ L }) => {
    const top = [...site.skills].sort((a, b) => b.level - a.level).slice(0, 8)
    return {
      text: L(
        `📊 **শীর্ষ স্কিল (দক্ষতার স্তর):**\n\n${bullets(top.map((x) => `${x.name} — ${toBn(x.level)}% (${level(x.level, "bn")})`))}\n\nনির্দিষ্ট স্কিল সম্পর্কে জানতে নাম লিখুন, যেমন “React”।`,
        `📊 **Top skills (proficiency):**\n\n${bullets(top.map((x) => `${x.name} — ${x.level}% (${level(x.level, "en")})`))}\n\nType a skill name, e.g. “React”, for details.`,
      ),
      suggestions: ["React", "Node.js", "Firebase", S(L).projects],
    }
  },
})

add({
  id: "skills_frontend",
  label: { bn: "ফ্রন্টএন্ড", en: "Frontend" },
  phrases: ["frontend", "front end", "ফ্রন্টএন্ড", "ফ্রন্ট এন্ড", "ui development", "client side", "frontend developer"],
  priority: 0.8,
  build: ({ L }) => {
    const f = site.skills.filter((x) => x.group === "Frontend")
    return {
      text: L(
        `🎨 **Frontend স্কিলস**\n\n${bullets(f.map((x) => `${x.name} — ${toBn(x.level)}%`))}\n\n✅ Responsive Design, Animation (Framer Motion), 3D (Three.js) নিয়েও কাজ করেন।`,
        `🎨 **Frontend skills**\n\n${bullets(f.map((x) => `${x.name} — ${x.level}%`))}\n\n✅ Also works with responsive design, animation (Framer Motion) and 3D (Three.js).`,
      ),
      suggestions: [S(L).backend, S(L).projects],
    }
  },
})

add({
  id: "skills_backend",
  label: { bn: "ব্যাকএন্ড", en: "Backend" },
  phrases: ["backend", "back end", "ব্যাকএন্ড", "ব্যাক এন্ড", "server side", "database", "ডাটাবেস", "ডাটাবেজ", "backend developer", "rest api", "authentication"],
  weak: ["api"],
  priority: 0.8,
  build: ({ L }) => {
    const b = site.skills.filter((x) => x.group === "Backend")
    return {
      text: L(
        `⚙️ **Backend স্কিলস**\n\n${bullets(b.map((x) => `${x.name} — ${toBn(x.level)}%`))}\n\n✅ REST API, Authentication (JWT / Firebase Auth), Deployment ও Performance Optimization-এর অভিজ্ঞতা আছে।`,
        `⚙️ **Backend skills**\n\n${bullets(b.map((x) => `${x.name} — ${x.level}%`))}\n\n✅ Experience with REST APIs, authentication (JWT / Firebase Auth), deployment and performance optimization.`,
      ),
      suggestions: [S(L).frontend, S(L).projects],
    }
  },
})

add({
  id: "design",
  label: { bn: "ডিজাইন", en: "Design" },
  phrases: ["design", "ডিজাইন", "graphic", "graphics", "গ্রাফিক্স", "গ্রাফিক ডিজাইন", "photoshop", "ফটোশপ", "illustrator", "ইলাস্ট্রেটর", "canva", "ক্যানভা", "indesign", "ui ux", "uiux", "logo design", "লোগো ডিজাইন", "ব্যানার", "banner", "poster", "পোস্টার"],
  priority: 0.4,
  build: ({ L }) => ({
    text: L(
      `🎨 **ডিজাইন স্কিলস**\n\n${bullets(["UI/UX ডিজাইন — Figma (৭০%)", "Graphics — Photoshop, Illustrator, InDesign, Canva", "লোগো, ব্র্যান্ডিং, ব্যানার, পোস্টার ও সোশ্যাল মিডিয়া ডিজাইন"])}\n\nOpen IT Institute-এ Graphics Designer হিসেবেও কাজ করেন।`,
      `🎨 **Design skills**\n\n${bullets(["UI/UX design — Figma (70%)", "Graphics — Photoshop, Illustrator, InDesign, Canva", "Logo, branding, banner, poster and social-media design"])}\n\nAlso works as a graphics designer at Open IT Institute.`,
    ),
    suggestions: [S(L).services, S(L).projects, S(L).contact],
  }),
})

/* generated: one intent per skill ("Does he know React?") */
site.skills.forEach((sk) => {
  const aliases = SKILL_ALIASES[sk.name] ?? [sk.name.toLowerCase()]
  add({
    id: `skill:${sk.name}`,
    label: { bn: sk.name, en: sk.name },
    phrases: aliases,
    priority: 1.3,
    build: ({ L, lang }) => {
      const key = sk.name.split(/[ .&]/)[0].toLowerCase()
      const used = site.projects.filter((p) => p.tech.some((t) => t.toLowerCase().includes(key)))
      const s = S(L)
      const isGit = sk.name.startsWith("Git")
      return {
        text: L(
          `✅ **${sk.name}** — ${toBn(sk.level)}% (${level(sk.level, lang)})\nগ্রুপ: ${sk.group}${used.length ? `\n\n📌 ব্যবহার করেছেন: ${used.map((p) => p.title).join(", ")}` : ""}${isGit ? `\n\n💻 GitHub: ${site.socials[0].href}` : ""}`,
          `✅ **${sk.name}** — ${sk.level}% (${level(sk.level, lang)})\nGroup: ${sk.group}${used.length ? `\n\n📌 Used in: ${used.map((p) => p.title).join(", ")}` : ""}${isGit ? `\n\n💻 GitHub: ${site.socials[0].href}` : ""}`,
        ),
        suggestions: [s.skills, s.projects, s.contact],
        actions: isGit ? [{ label: "GitHub", href: site.socials[0].href }] : undefined,
      }
    },
  })
})

add({
  id: "tech_unknown",
  label: { bn: "অন্যান্য টেক", en: "Other tech" },
  phrases: UNKNOWN_TECH,
  priority: 0.1,
  build: ({ L, matched, query }) => {
    const name = matched[0] ? query.match(new RegExp(matched[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"))?.[0] ?? matched[0] : ""
    const s = S(L)
    return {
      text: L(
        `ℹ️ **${name}** তার পোর্টফোলিওর প্রকাশিত স্কিল তালিকায় নেই।\n\nতার মূল শক্তি: React, Next.js, Node.js, MongoDB ও Firebase। নতুন টেকনোলজি শেখার ব্যাপারে তিনি আগ্রহী — নির্দিষ্ট প্রজেক্টে ${name} দরকার হলে সরাসরি জিজ্ঞাসা করুন।`,
        `ℹ️ **${name}** isn't on his published skill list.\n\nHis core stack is React, Next.js, Node.js, MongoDB and Firebase. He's keen to learn new tech — if your project needs ${name}, just ask him directly.`,
      ),
      suggestions: [s.skills, s.contact],
      actions: [{ label: L("Tonoy-কে জিজ্ঞাসা করুন", "Ask Tonoy"), href: mailto(`Question about ${name}`, `Hi Tonoy, do you work with ${name}?`) }],
    }
  },
})

/* ── experience / education ── */
add({
  id: "experience",
  label: { bn: "অভিজ্ঞতা", en: "Experience" },
  phrases: ["অভিজ্ঞতা", "experience", "work experience", "কাজের অভিজ্ঞতা", "career", "ক্যারিয়ার", "work history", "job history", "কোথায় কাজ করেন", "কোথায় কাজ করে", "চাকরি", "কর্মজীবন", "professional background", "ovijjota", "where does he work", "where do you work", "where is he working", "workplace", "employer", "which company", "কোন কোম্পানি"],
  weak: ["work", "কাজ"],
  priority: 0.3,
  build: ({ L }) => {
    const s = S(L)
    const e = site.experience
    return {
      text: L(
        `💼 **কাজের অভিজ্ঞতা**\n\n${e.map((x, i) => `**${toBn(i + 1)}. ${x.title}**\n${x.company} · ${x.period}\n${x.text.split(". ")[0]}.`).join("\n\n")}`,
        `💼 **Work experience**\n\n${e.map((x, i) => `**${i + 1}. ${x.title}**\n${x.company} · ${x.period}\n${x.text.split(". ")[0]}.`).join("\n\n")}`,
      ),
      suggestions: [s.education, s.projects, s.resume],
      actions: [{ label: L("অভিজ্ঞতা সেকশন", "Experience section"), scroll: "#experience" }],
    }
  },
  more: ({ L }) => ({
    text: L(
      `📌 **বিস্তারিত**\n\n${site.experience.map((x) => `**${x.company}**\n${x.text}\n🛠 ${x.tech.join(" · ")}`).join("\n\n")}`,
      `📌 **In detail**\n\n${site.experience.map((x) => `**${x.company}**\n${x.text}\n🛠 ${x.tech.join(" · ")}`).join("\n\n")}`,
    ),
    suggestions: [S(L).education, S(L).resume],
  }),
})

add({
  id: "current_job",
  label: { bn: "বর্তমান কাজ", en: "Current job" },
  phrases: ["এখন কি করেন", "এখন কী করেন", "এখন কি করে", "বর্তমানে কি করেন", "বর্তমানে", "current job", "currently working", "present job", "what does he do", "what do you do", "কি করেন", "কী করেন", "পেশা", "profession", "occupation", "job title", "ki koren"],
  priority: 0.4,
  build: ({ L }) => ({
    text: L(
      `👨‍💻 **বর্তমান কাজ**\n\n${bullets([`${site.experience[0].title} — ${site.experience[0].company}`, `${site.experience[1].title} — ${site.experience[1].company}`])}\n\nসাথে ক্লায়েন্টদের জন্য ফ্রিল্যান্স ওয়েব ডেভেলপমেন্টও করেন (${site.freelance}).`,
      `👨‍💻 **What he does now**\n\n${bullets([`${site.experience[0].title} — ${site.experience[0].company}`, `${site.experience[1].title} — ${site.experience[1].company}`])}\n\nAlso takes on freelance web development projects (${site.freelance}).`,
    ),
    suggestions: [S(L).experience, S(L).hire],
  }),
})

add({
  id: "openit",
  label: { bn: "Open IT Institute", en: "Open IT Institute" },
  phrases: ["open it", "ওপেন আইটি", "openit", "ওপেনআইটি", "ইন্সট্রাক্টর", "ইনস্ট্রাক্টর", "instructor", "teacher", "শিক্ষক", "টিচার", "ট্রেইনার", "trainer", "পড়ান", "পড়ায়", "teach", "teaching", "কোর্স করান", "ms office", "microsoft office", "এমএস অফিস", "মাইক্রোসফট অফিস", "excel", "word", "powerpoint"],
  priority: 0.2,
  build: ({ L }) => ({
    text: L(
      `🏫 **Open IT Institute** (২০২১ থেকে — ${toBn(yearsTeaching())}+ বছর)\n\nতিনি এখানে **Microsoft Office Application Instructor (Level 1)**, **Executive Mentor** ও **Graphics Designer** হিসেবে কাজ করেন।\n\n${bullets(["Word, Excel, PowerPoint, Access — হাতে-কলমে ট্রেইনিং", "অফিস অটোমেশন ও ডাটা ম্যানেজমেন্ট", "ওয়েব ডেভেলপমেন্ট ও প্রবলেম-সলভিংয়ের ফান্ডামেন্টালস", "লোগো, ব্যানার ও সোশ্যাল মিডিয়া ডিজাইন"])}\n\n🌐 ওয়েবসাইট: https://openitinstitute-c8d2d.web.app`,
      `🏫 **Open IT Institute** (since 2021 — ${yearsTeaching()}+ years)\n\nHe works here as a **Microsoft Office Application Instructor (Level 1)**, **Executive Mentor** and **Graphics Designer**.\n\n${bullets(["Hands-on Word, Excel, PowerPoint and Access training", "Office automation and data management", "Web development and problem-solving fundamentals", "Logo, banner and social-media design"])}\n\n🌐 Website: https://openitinstitute-c8d2d.web.app`,
    ),
    suggestions: [S(L).experience, S(L).projects, S(L).contact],
    actions: [{ label: "Open IT Institute", href: "https://openitinstitute-c8d2d.web.app" }],
  }),
})

add({
  id: "programming_hero",
  label: { bn: "Programming Hero", en: "Programming Hero" },
  phrases: ["programming hero", "প্রোগ্রামিং হিরো", "batch 10", "ব্যাচ ১০", "ব্যাচ 10", "bootcamp", "বুটক্যাম্প", "internship", "ইন্টার্নশিপ"],
  priority: 0.5,
  build: ({ L }) => ({
    text: L(
      `💻 **Programming Hero**\n\nComplete Web Development Course (Batch 10) সম্পন্ন করেছেন এবং ইন্টার্নশিপে কাজ করেছেন।\n\n${bullets(["React.js, Node.js, Express.js, MongoDB", "Responsive UI, REST API integration, Authentication", "Performance optimization ও Deployment", "ব্যক্তিগত ও টিম প্রজেক্টে হাতে-কলমে কাজ"])}\n\n🔗 https://www.programming-hero.com/`,
      `💻 **Programming Hero**\n\nCompleted the Complete Web Development Course (Batch 10) and an internship.\n\n${bullets(["React.js, Node.js, Express.js, MongoDB", "Responsive UI, REST API integration, authentication", "Performance optimization and deployment", "Hands-on individual and team projects"])}\n\n🔗 https://www.programming-hero.com/`,
    ),
    suggestions: [S(L).experience, S(L).projects],
  }),
})

add({
  id: "education",
  label: { bn: "শিক্ষা", en: "Education" },
  phrases: ["শিক্ষা", "শিক্ষাগত যোগ্যতা", "education", "পড়াশোনা", "পড়াশুনা", "ssc", "hsc", "কলেজ", "college", "স্কুল", "school", "studying", "qualification", "qualifications", "degree", "ডিগ্রি", "কোথায় পড়ে", "কোথায় পড়েন", "university", "ভার্সিটি", "বিশ্ববিদ্যালয়", "academic"],
  priority: 0.3,
  build: ({ L }) => ({
    text: L(
      `🎓 **শিক্ষা**\n\n${site.education.map((e) => `• **${e.title}** (${e.period})\n   ${e.institution}`).join("\n")}`,
      `🎓 **Education**\n\n${site.education.map((e) => `• **${e.title}** (${e.period})\n   ${e.institution}`).join("\n")}`,
    ),
    suggestions: [S(L).experience, S(L).skills, S(L).resume],
  }),
})

add({
  id: "certificates",
  label: { bn: "সার্টিফিকেট", en: "Certificates" },
  phrases: ["সার্টিফিকেট", "certificate", "certificates", "certification", "certifications", "achievement", "achievements", "অর্জন", "সনদ"],
  build: ({ L }) => ({
    text: L(
      `🏅 **সার্টিফিকেট**\n\n${bullets(site.certificates.map((c) => `${c.name} — ${c.issuer} (${toBn(c.year)})`))}`,
      `🏅 **Certificates**\n\n${bullets(site.certificates.map((c) => `${c.name} — ${c.issuer} (${c.year})`))}`,
    ),
    suggestions: [S(L).education, S(L).experience],
  }),
})

add({
  id: "languages",
  label: { bn: "ভাষা", en: "Languages" },
  phrases: ["ভাষা", "language", "languages", "spoken languages", "কোন কোন ভাষা", "কোন ভাষায়", "do you speak", "does he speak"],
  weak: ["english", "hindi", "ইংরেজি", "হিন্দি", "bengali", "বাংলা"],
  build: ({ L }) => ({
    text: L(
      `🗣️ **ভাষা**\n\n${bullets(site.languages.map((x) => `${x.name} — ${x.level === "Native" ? "মাতৃভাষা" : x.level === "Fluent" ? "সাবলীল" : "কথোপকথনের মতো"} (${toBn(x.value)}%)`))}`,
      `🗣️ **Languages**\n\n${bullets(site.languages.map((x) => `${x.name} — ${x.level} (${x.value}%)`))}`,
    ),
    suggestions: [S(L).about, S(L).contact],
  }),
})

/* ── projects ── */
add({
  id: "projects",
  label: { bn: "প্রজেক্টসমূহ", en: "Projects" },
  phrases: ["প্রজেক্ট", "project", "projects", "কাজের নমুনা", "work samples", "showcase", "কি কি বানিয়েছ", "কি বানিয়েছেন", "কী বানিয়েছেন", "what has he built", "what did he build", "what has he made", "বানিয়েছে", "বানিয়েছেন", "live demo", "লাইভ ডেমো", "লাইভ", "demo", "case study", "কাজগুলো", "কাজ গুলো", "portfolio work", "prokolpo", "kaj gulo", "kajgulo", "kajer namuna", "projects dekhan"],
  priority: 0.3,
  build: ({ L }) => {
    const list = projectList()
    return {
      text: L(
        `🚀 **নির্বাচিত প্রজেক্ট**\n\n${list.map((p, i) => `${toBn(i + 1)}. **${p.title}** — ${p.tag}`).join("\n")}\n\nযেকোনো প্রজেক্টের নাম লিখলে বিস্তারিত ও লাইভ লিংক দেব।`,
        `🚀 **Selected projects**\n\n${list.map((p, i) => `${i + 1}. **${p.title}** — ${p.tag}`).join("\n")}\n\nType a project name for details and the live link.`,
      ),
      suggestions: list.slice(0, 4).map((p) => p.title),
      actions: [{ label: L("প্রজেক্ট সেকশন", "Projects section"), scroll: "#work" }, { label: "GitHub", href: site.socials[0].href }],
    }
  },
  more: ({ L }) => ({
    text: L(
      `📋 **সব প্রজেক্ট — সংক্ষেপে**\n\n${site.projects.map((p) => `**${p.title}** (${p.launched})\n${p.text}\n🛠 ${p.tech.join(" · ")}\n🔗 ${p.live}`).join("\n\n")}`,
      `📋 **All projects at a glance**\n\n${site.projects.map((p) => `**${p.title}** (${p.launched})\n${p.text}\n🛠 ${p.tech.join(" · ")}\n🔗 ${p.live}`).join("\n\n")}`,
    ),
    suggestions: [S(L).hire, S(L).contact],
  }),
})

site.projects.forEach((p) => {
  const aliases = [...(PROJECT_ALIASES[p.title] ?? []), p.title.toLowerCase()]
  add({
    id: `project:${p.title}`,
    label: { bn: p.title, en: p.title },
    phrases: aliases,
    priority: 0.5,
    build: ({ L }) => ({
      text: L(
        `🚀 **${p.title}**\n_${p.tag} · ${p.launched}_\n\n${p.text}\n\n**মূল ফিচার:**\n${bullets(p.features)}\n\n🛠 **টেক:** ${p.tech.join(" · ")}\n🔗 Live: ${p.live}${p.source ? `\n📂 Source: ${p.source}` : ""}`,
        `🚀 **${p.title}**\n_${p.tag} · ${p.launched}_\n\n${p.text}\n\n**Key features:**\n${bullets(p.features)}\n\n🛠 **Tech:** ${p.tech.join(" · ")}\n🔗 Live: ${p.live}${p.source ? `\n📂 Source: ${p.source}` : ""}`,
      ),
      suggestions: [S(L).projects, S(L).hire, S(L).contact],
      actions: [{ label: L("লাইভ ডেমো", "Live demo"), href: p.live }, ...(p.source ? [{ label: "Source code", href: p.source }] : [])],
    }),
  })
})

EXTRA_PROJECTS.forEach((p) => {
  add({
    id: `project:${p.key}`,
    label: { bn: p.title, en: p.title },
    phrases: p.aliases,
    priority: 0.5,
    build: ({ L }) => ({
      text: L(
        `🚀 **${p.title}**\n_${p.tag}_\n\n${p.text.bn}${p.live ? `\n\n🔗 Live: ${p.live}` : "\n\n🔜 লিংক ও বিস্তারিত শিগগিরই আসছে।"}`,
        `🚀 **${p.title}**\n_${p.tag}_\n\n${p.text.en}${p.live ? `\n\n🔗 Live: ${p.live}` : "\n\n🔜 Link and details coming soon."}`,
      ),
      suggestions: [S(L).projects, S(L).contact],
      actions: p.live ? [{ label: L("লাইভ ডেমো", "Live demo"), href: p.live }] : undefined,
    }),
  })
})

/* ── services / hiring ── */
add({
  id: "services",
  label: { bn: "সার্ভিস", en: "Services" },
  phrases: ["সার্ভিস", "services", "service", "কি করে দেন", "কী সেবা", "সেবা", "what do you offer", "what does he offer", "offer", "web development service", "ওয়েবসাইট বানাতে", "ওয়েবসাইট বানিয়ে", "website বানাতে", "কি কি সার্ভিস", "কী কী সার্ভিস"],
  priority: 0.3,
  build: ({ L }) => ({
    text: L(
      `🛠️ **সার্ভিসসমূহ**\n\n${site.services.map((x) => `• **${x.title}**\n   ${x.text}`).join("\n")}\n\n✅ বর্তমানে ফ্রিল্যান্স কাজের জন্য **${site.freelance}**।`,
      `🛠️ **Services**\n\n${site.services.map((x) => `• **${x.title}**\n   ${x.text}`).join("\n")}\n\n✅ Currently **${site.freelance}** for freelance work.`,
    ),
    suggestions: [S(L).hire, S(L).pricing, S(L).projects],
  }),
})

add({
  id: "hire",
  label: { bn: "ফ্রিল্যান্স কাজ", en: "Hire" },
  phrases: ["freelance", "ফ্রিল্যান্স", "ফ্রীলান্স", "hire", "hiring", "কাজ দিতে", "কাজ করাতে", "available", "উপলব্ধ", "খালি আছেন", "কাজ নেন", "কাজ নিবেন", "নিয়োগ", "job offer", "opportunity", "collaborate", "collaboration", "কোলাবোরেশন", "work with you", "work with him", "একসাথে কাজ", "প্রজেক্ট করাতে", "ওয়েবসাইট করাতে", "চাকরি দিতে", "recruit", "recruiter", "রিক্রুট", "রিক্রুটার", "open to work", "অপেন টু ওয়ার্ক", "need a developer", "ডেভেলপার দরকার", "ডেভেলপার লাগবে", "i want to build", "want to build", "i need a website", "need a website", "build a website", "build me", "develop a website", "make a website", "i want a website", "ওয়েবসাইট বানাতে হবে", "অ্যাপ বানাতে হবে", "বানিয়ে দিতে পারবেন", "বানিয়ে দিবেন", "বানিয়ে দিন", "ওয়েবসাইট দরকার", "ওয়েবসাইট লাগবে"],
  priority: 0.4,
  build: ({ L }) => {
    const open = workStatus()
    return {
      text: L(
        `✅ **হ্যাঁ, কাজের জন্য ${site.freelance}!**\n\nTonoy জুনিয়র ডেভেলপার পজিশন, ফ্রিল্যান্স প্রজেক্ট ও কোলাবোরেশনের জন্য উন্মুক্ত।\n\n**শুরু করার সহজ উপায়:**\n${bullets(["প্রজেক্টের ধরন ও লক্ষ্য লিখুন", "আনুমানিক পেজ/ফিচার ও ডেডলাইন জানান", "ইমেইল বা WhatsApp-এ পাঠান"])}\n\n${open ? "🟢 এখন কাজের সময় — দ্রুত উত্তর পাবেন।" : "🌙 এখন কাজের সময়ের বাইরে — মেসেজ রাখুন, পরবর্তী কর্মদিবসে উত্তর পাবেন।"}`,
        `✅ **Yes — ${site.freelance} for work!**\n\nTonoy is open to junior developer roles, freelance projects and collaborations.\n\n**An easy way to start:**\n${bullets(["Describe the project and its goal", "Share rough pages/features and your deadline", "Send it by email or WhatsApp"])}\n\n${open ? "🟢 It's working hours now — expect a quick reply." : "🌙 Outside working hours right now — leave a message and you'll hear back next working day."}`,
      ),
      suggestions: [S(L).pricing, S(L).projects, S(L).contact],
      actions: [
        { label: L("ইমেইল পাঠান", "Send email"), href: mailto("Project inquiry — via portfolio chat", "Hi Tonoy,\n\nI'd like to discuss a project:\n- Type: \n- Goal: \n- Deadline: \n") },
        { label: "WhatsApp", href: waLink("Hi Tonoy, I found you via your portfolio and would like to discuss a project.") },
      ],
    }
  },
})

add({
  id: "pricing",
  label: { bn: "খরচ", en: "Pricing" },
  phrases: ["price", "pricing", "rate", "rates", "cost", "কত টাকা", "খরচ", "রেট", "দাম", "charge", "fee", "fees", "বাজেট", "budget", "কত লাগবে", "কত নেন", "quotation", "quote", "ফি", "ভাড়া", "কত পড়বে", "কত খরচ", "কত খরচ হবে", "how much"],
  priority: 0.3,
  build: ({ L, query }) => {
    const course = /কোর্স|course|ভর্তি|admission/i.test(query)
    return {
      text: course
        ? L(
            "🎓 কোর্স ফি ও ভর্তির তথ্যের জন্য **Open IT Institute**-এ সরাসরি যোগাযোগ করুন:\n🌐 https://openitinstitute-c8d2d.web.app\n\nTonoy-কেও জিজ্ঞাসা করতে পারেন।",
            "🎓 For course fees and admissions, please contact **Open IT Institute** directly:\n🌐 https://openitinstitute-c8d2d.web.app\n\nYou can also ask Tonoy.",
          )
        : L(
            `💰 কোনো নির্দিষ্ট দাম প্রকাশ করা নেই — খরচ নির্ভর করে প্রজেক্টের **ধরন, ফিচার, পেজ সংখ্যা ও সময়সীমার** ওপর।\n\nকাজের বিবরণ পাঠালে আপনার জন্য একটি পরিষ্কার কোটেশন দেওয়া হবে।\n\n${bullets(["ওয়েবসাইটের ধরন (পোর্টফোলিও / ই-কমার্স / ড্যাশবোর্ড …)", "প্রয়োজনীয় ফিচার", "ডেডলাইন ও বাজেটের ধারণা"])}`,
            `💰 There's no fixed public price — cost depends on the project's **type, features, number of pages and timeline**.\n\nSend the details and you'll get a clear quote.\n\n${bullets(["Type of site (portfolio / e-commerce / dashboard …)", "Required features", "Deadline and rough budget"])}`,
          ),
      suggestions: [S(L).hire, S(L).contact, S(L).projects],
      actions: [{ label: L("কোটেশন চান", "Request a quote"), href: mailto("Quote request — via portfolio chat", "Hi Tonoy,\n\nPlease share a quote for:\n- Project type: \n- Features: \n- Deadline: \n- Budget: \n") }],
    }
  },
})

/* ── contact / links ── */
add({
  id: "contact",
  label: { bn: "যোগাযোগ", en: "Contact" },
  phrases: ["যোগাযোগ", "contact", "ফোন", "phone", "নম্বর", "নাম্বার", "number", "মোবাইল", "mobile", "call", "কল", "ইমেইল", "ইমেল", "email", "মেইল", "mail", "reach", "how to reach", "কিভাবে যোগাযোগ", "কীভাবে যোগাযোগ", "get in touch", "whatsapp", "হোয়াটসঅ্যাপ", "হোয়াটসএপ", "হোয়াটস অ্যাপ", "jogajog"],
  weak: ["message", "মেসেজ"],
  priority: 0.4,
  build: ({ L }) => {
    const open = workStatus()
    return {
      text: L(
        `📞 **যোগাযোগ**\n\n${bullets([`ফোন / WhatsApp: ${site.phone}`, `ইমেইল: ${site.email}`, `লোকেশন: ${site.location}`, `কাজের সময়: ${site.workingHours}`])}\n\n${open ? "🟢 এখন কাজের সময় চলছে।" : "🌙 এখন কাজের সময়ের বাইরে — মেসেজ রাখুন।"}`,
        `📞 **Contact**\n\n${bullets([`Phone / WhatsApp: ${site.phone}`, `Email: ${site.email}`, `Location: ${site.location}`, `Working hours: ${site.workingHours}`])}\n\n${open ? "🟢 It's working hours now." : "🌙 Outside working hours — leave a message."}`,
      ),
      suggestions: [S(L).social, S(L).hire, S(L).hours],
      actions: [
        { label: L("ইমেইল", "Email"), href: `mailto:${site.email}` },
        { label: "WhatsApp", href: waLink() },
        { label: L("কল করুন", "Call"), href: `tel:+${site.whatsapp}` },
        { label: L("কন্টাক্ট ফর্ম", "Contact form"), scroll: "#contact" },
      ],
    }
  },
})

add({
  id: "social",
  label: { bn: "সোশ্যাল লিংক", en: "Social links" },
  phrases: ["social", "সোশ্যাল", "সোশ্যাল মিডিয়া", "social media", "github link", "github profile", "github account", "github id", "github repo", "github repository", "গিটহাব লিংক", "গিটহাব প্রোফাইল", "repository", "source code", "সোর্স কোড", "linkedin", "লিংকডইন", "লিঙ্কডইন", "লিংকড ইন", "facebook", "ফেসবুক", "youtube", "ইউটিউব", "twitter", "টুইটার", "dev.to", "devto", "dev community", "profile link", "প্রোফাইল লিংক", "instagram", "ইনস্টাগ্রাম", "telegram", "টেলিগ্রাম"],
  priority: 0.4,
  build: ({ L, query }) => {
    const q = query.toLowerCase()
    const pick = (re: RegExp) => site.socials.find((s) => re.test(s.label.toLowerCase()))
    const one = /github|গিটহাব|repo|source|সোর্স/.test(q) ? pick(/github/)
      : /linkedin|লিংকডইন|লিঙ্কডইন|লিংকড/.test(q) ? pick(/linkedin/)
      : /facebook|ফেসবুক/.test(q) ? pick(/facebook/)
      : /youtube|ইউটিউব/.test(q) ? pick(/youtube/)
      : /twitter|টুইটার/.test(q) ? pick(/twitter|x/)
      : /dev\.to|devto|dev community/.test(q) ? pick(/dev/)
      : undefined
    const list = one ? [one] : site.socials
    return {
      text: L(
        `🔗 **${one ? one.label : "সোশ্যাল প্রোফাইল"}**\n\n${list.map((s) => `• ${s.label}: ${s.href}`).join("\n")}`,
        `🔗 **${one ? one.label : "Social profiles"}**\n\n${list.map((s) => `• ${s.label}: ${s.href}`).join("\n")}`,
      ),
      suggestions: [S(L).contact, S(L).projects, S(L).resume],
      actions: list.slice(0, 4).map((s) => ({ label: s.label, href: s.href })),
    }
  },
})

add({
  id: "resume",
  label: { bn: "রেজিউমে", en: "Résumé" },
  phrases: ["resume", "résumé", "রেজিউমে", "রিজিউম", "রেজুমে", "রিজিউমে", "cv", "সিভি", "download cv", "ডাউনলোড cv", "curriculum vitae", "biodata pdf"],
  priority: 0.5,
  build: ({ L }) => ({
    text: L(
      `📄 **রেজিউমে / CV**\n\n• দেখুন: ${site.resume.view}\n• ডাউনলোড: ${site.resume.download}`,
      `📄 **Résumé / CV**\n\n• View: ${site.resume.view}\n• Download: ${site.resume.download}`,
    ),
    suggestions: [S(L).experience, S(L).hire, S(L).contact],
    actions: [{ label: L("CV ডাউনলোড", "Download CV"), href: site.resume.download }, { label: L("অনলাইনে দেখুন", "View online"), href: site.resume.view }],
  }),
})

add({
  id: "portfolio",
  label: { bn: "পোর্টফোলিও", en: "Portfolio" },
  phrases: ["portfolio", "পোর্টফোলিও", "website link", "ওয়েবসাইট লিংক", "your website", "his website", "তোমার ওয়েবসাইট", "তার ওয়েবসাইট", "portfolio link", "site link", "url"],
  weak: ["website", "ওয়েবসাইট", "site", "link", "লিংক"],
  priority: 0.3,
  build: ({ L }) => ({
    text: L(
      `🌐 **পোর্টফোলিও**\n${SITE_URL}\n\n**সেকশনসমূহ:** ${SECTIONS.map((s) => s.label.bn).join(" · ")}`,
      `🌐 **Portfolio**\n${SITE_URL}\n\n**Sections:** ${SECTIONS.map((s) => s.label.en).join(" · ")}`,
    ),
    suggestions: [S(L).site, S(L).projects, S(L).blog],
    actions: [{ label: L("ওয়েবসাইট খুলুন", "Open website"), href: SITE_URL }],
  }),
})

add({
  id: "site_info",
  label: { bn: "এই সাইট", en: "This site" },
  phrases: ["how is this site built", "how was this website made", "how was this site made", "কিভাবে বানানো", "কীভাবে বানানো", "এই ওয়েবসাইট", "এই সাইট", "this website", "this site", "tech used in this site", "built with", "কিসে বানানো", "3d globe", "globe", "গ্লোব", "animation", "এনিমেশন", "অ্যানিমেশন", "hosting", "হোস্টিং", "firebase hosting", "seo", "এসইও", "three js", "threejs", "source of this site", "light dark", "লাইট ডার্ক"],
  priority: 0.6,
  build: ({ L }) => ({
    text: L(
      `⚡ **এই ওয়েবসাইট যেভাবে বানানো**\n\n${bullets(["**Next.js + React** (static export)", "**Three.js** — ব্যাকগ্রাউন্ডের ৩D গ্লোব, যেখানে স্কিলগুলো ঘোরে", "**Framer Motion** — স্ক্রল ও ইন্টারঅ্যাকশন অ্যানিমেশন", "**Tailwind CSS** — ৬টা লাইভ কালার থিম + Light/Dark মোড", "**Firebase Hosting** + পূর্ণ SEO (Sitemap, JSON-LD, Open Graph)", "ক্লিক ও স্ক্রল সাউন্ড, ব্লগ ও এই চ্যাট অ্যাসিস্ট্যান্ট"])}\n\n🎛️ চেষ্টা করুন: “ডার্ক মোড”, “রং বদলাও”`,
      `⚡ **How this website is built**\n\n${bullets(["**Next.js + React** (static export)", "**Three.js** — the background 3D globe where skills orbit", "**Framer Motion** — scroll and interaction animation", "**Tailwind CSS** — 6 live color themes + light/dark mode", "**Firebase Hosting** + full SEO (sitemap, JSON-LD, Open Graph)", "Click & scroll sounds, a blog and this chat assistant"])}\n\n🎛️ Try: “dark mode”, “change color”`,
    ),
    suggestions: [S(L).skills, S(L).projects, S(L).help],
    actions: [{ label: L("ডার্ক মোড", "Dark mode"), href: undefined }, { label: L("স্কিল গ্লোব", "Skill globe"), scroll: "#skills" }].filter((a) => a.scroll),
  }),
})

add({
  id: "blog",
  label: { bn: "ব্লগ", en: "Blog" },
  phrases: ["blog", "ব্লগ", "article", "articles", "আর্টিকেল", "post", "posts", "পোস্ট", "লেখা", "tutorial", "tutorials", "টিউটোরিয়াল", "write about", "writing"],
  priority: 0.3,
  build: ({ L }) => ({
    text: L(
      `✍️ **ব্লগ আর্টিকেল**\n\n${posts.map((p, i) => `${toBn(i + 1)}. **${p.title}** (${p.readTime})`).join("\n")}\n\nযেকোনোটার নাম লিখুন, লিংক দেব।`,
      `✍️ **Blog articles**\n\n${posts.map((p, i) => `${i + 1}. **${p.title}** (${p.readTime})`).join("\n")}\n\nType a title and I'll share the link.`,
    ),
    suggestions: posts.slice(0, 3).map((p) => p.title),
    actions: [{ label: L("সব আর্টিকেল", "All articles"), href: link("/blog/") }],
  }),
})

posts.forEach((p) => {
  add({
    id: `post:${p.slug}`,
    label: { bn: p.title, en: p.title },
    phrases: [...(BLOG_ALIASES[p.slug] ?? []), p.title.toLowerCase()],
    priority: 0.7,
    build: ({ L }) => ({
      text: L(
        `📝 **${p.title}**\n${p.dateLabel} · ${p.readTime} · ${p.category}\n\n${p.excerpt}\n\n🔗 ${link(`/blog/${p.slug}/`)}`,
        `📝 **${p.title}**\n${p.dateLabel} · ${p.readTime} · ${p.category}\n\n${p.excerpt}\n\n🔗 ${link(`/blog/${p.slug}/`)}`,
      ),
      suggestions: [S(L).blog, S(L).projects],
      actions: [{ label: L("আর্টিকেল পড়ুন", "Read article"), href: link(`/blog/${p.slug}/`) }],
    }),
  })
})

/* ── personal / meta ── */
add({
  id: "interests",
  label: { bn: "শখ", en: "Interests" },
  phrases: ["hobby", "hobbies", "শখ", "interest", "interests", "আগ্রহ", "পছন্দ", "free time", "অবসর", "ভালোবাসে", "ভালোবাসেন", "passion"],
  build: ({ L }) => ({
    text: L(
      `❤️ **আগ্রহ ও শখ**\n\n${bullets(site.about.interests)}\n\nনতুন টেকনোলজি শেখা, ওপেন সোর্স, এবং এমন ডিজিটাল অভিজ্ঞতা তৈরি করা যা মানুষকে যুক্ত করে।`,
      `❤️ **Interests**\n\n${bullets(site.about.interests)}\n\nLearning new tech, open source, and building digital experiences that connect people.`,
    ),
    suggestions: [S(L).about, S(L).skills],
  }),
})

add({
  id: "goals",
  label: { bn: "লক্ষ্য", en: "Goals" },
  phrases: ["goal", "goals", "লক্ষ্য", "future", "ভবিষ্যৎ", "ভবিষ্যত", "plan", "পরিকল্পনা", "learning", "কি শিখছেন", "কী শিখছেন", "generative ai", "জেনারেটিভ", "chatbot", "চ্যাটবট", "voicebot", "ai", "এআই", "artificial intelligence", "next step", "what is he learning"],
  priority: 0.2,
  build: ({ L }) => ({
    text: L(
      `🎯 **যে লক্ষ্যে এগোচ্ছেন**\n\n${bullets(["স্কেলেবল ও মেইনটেইনেবল Full Stack অ্যাপ্লিকেশন তৈরি", "JavaScript, React/Next.js ও Backend আর্কিটেকচারে আরও গভীরতা", "Conversational AI, Chatbot ও Generative AI ইন্টিগ্রেশন শেখা", "প্রযুক্তি শেখাতে সাহায্য করে এমন এডুকেশনাল টুল তৈরি"])}`,
      `🎯 **What he's working toward**\n\n${bullets(["Building scalable, maintainable full-stack applications", "Going deeper into JavaScript, React/Next.js and backend architecture", "Learning conversational AI, chatbots and Generative AI integrations", "Creating educational tools that help people learn technology"])}`,
    ),
    suggestions: [S(L).projects, S(L).skills, S(L).hire],
  }),
})

add({
  id: "strengths",
  label: { bn: "কেন Tonoy", en: "Why Tonoy" },
  phrases: ["why hire", "কেন নিব", "কেন নিয়োগ", "strength", "strengths", "শক্তি", "বিশেষত্ব", "what makes", "unique", "best at", "সেরা কি", "কেন আপনাকে", "কেন তাকে", "why choose", "why him", "কেন বেছে"],
  priority: 0.3,
  build: ({ L }) => ({
    text: L(
      `⭐ **কেন Tonoy?**\n\n${bullets(["ডিজাইন + ডেভেলপমেন্ট — দুই দিকেই দক্ষ, তাই UI থেকে API পর্যন্ত একজনেই", "পারফরম্যান্স, SEO ও Responsive-এ বিশেষ নজর", "মোশন ও ৩D ইন্টারঅ্যাকশনে সৃজনশীল (এই সাইটই প্রমাণ)", "শেখানোর অভিজ্ঞতা — পরিষ্কারভাবে যোগাযোগ ও টিমওয়ার্ক", "লাইভ প্রজেক্ট ও পাবলিক GitHub — নিজে যাচাই করে নিন"])}`,
      `⭐ **Why Tonoy?**\n\n${bullets(["Design + development — one person from UI to API", "Strong focus on performance, SEO and responsiveness", "Creative with motion and 3D interaction (this very site is the proof)", "Teaching experience — clear communication and teamwork", "Live projects and a public GitHub — verify it yourself"])}`,
    ),
    suggestions: [S(L).projects, S(L).hire, S(L).resume],
  }),
})

add({
  id: "hours",
  label: { bn: "কাজের সময়", en: "Working hours" },
  phrases: ["working hours", "কাজের সময়", "office hours", "অফিস টাইম", "অফিস আওয়ার", "timezone", "time zone", "টাইমজোন", "কখন পাওয়া", "কখন কথা", "open now", "এখন কি অনলাইনে", "এখন কি খোলা", "available now", "best time", "ছুটি", "weekend", "কখন কল করব", "কখন যোগাযোগ", "online now", "is he online", "is he available now", "অনলাইনে আছেন", "অনলাইনে"],
  weak: ["সময়", "কখন", "when"],
  priority: 0.5,
  build: ({ L }) => {
    const n = dhaka()
    const open = workStatus()
    const hh = String(n.hour).padStart(2, "0")
    const mm = String(n.minute).padStart(2, "0")
    return {
      text: L(
        `🕒 **কাজের সময়**\n${site.workingHours}\nটাইমজোন: ${site.timezone}\n\nবাংলাদেশে এখন ${toBn(hh)}:${toBn(mm)} — ${open ? "🟢 **কাজের সময় চলছে**, দ্রুত উত্তর পাবেন।" : "🌙 **কাজের সময়ের বাইরে**। মেসেজ রেখে যান, পরবর্তী কর্মদিবসে উত্তর পাবেন।"}`,
        `🕒 **Working hours**\n${site.workingHours}\nTimezone: ${site.timezone}\n\nIt's ${hh}:${mm} in Bangladesh — ${open ? "🟢 **within working hours**, expect a quick reply." : "🌙 **outside working hours**. Leave a message and you'll hear back next working day."}`,
      ),
      suggestions: [S(L).contact, S(L).hire],
      actions: [{ label: "WhatsApp", href: waLink() }, { label: L("ইমেইল", "Email"), href: `mailto:${site.email}` }],
    }
  },
})

/* ── commands (run on the page) ── */
add({
  id: "cmd_dark",
  label: { bn: "ডার্ক মোড", en: "Dark mode" },
  phrases: ["dark mode", "ডার্ক মোড", "dark theme", "ডার্ক থিম", "night mode", "নাইট মোড", "অন্ধকার", "darkmode", "dark"],
  priority: 1.5,
  build: ({ L }) => ({ text: L("🌙 ডার্ক মোড চালু করলাম।", "🌙 Dark mode on."), commands: ["theme:dark"], suggestions: [S(L).help] }),
})
add({
  id: "cmd_light",
  label: { bn: "লাইট মোড", en: "Light mode" },
  phrases: ["light mode", "লাইট মোড", "light theme", "লাইট থিম", "day mode", "ডে মোড", "সাদা থিম", "lightmode", "bright mode", "light"],
  priority: 1.5,
  build: ({ L }) => ({ text: L("☀️ লাইট মোড চালু করলাম।", "☀️ Light mode on."), commands: ["theme:light"], suggestions: [S(L).help] }),
})
add({
  id: "cmd_palette",
  label: { bn: "রং বদলান", en: "Change color" },
  phrases: ["change color", "color theme", "রং বদল", "কালার বদল", "রং পরিবর্তন", "next color", "next theme", "থিম বদল", "colour", "রঙ", "change theme", "নতুন রং", "palette", "রং চেঞ্জ", "color change"],
  priority: 1.5,
  build: ({ L }) => ({ text: L("🎨 পরের কালার থিমে বদলে দিলাম!", "🎨 Switched to the next color theme!"), commands: ["palette:next"], suggestions: [S(L).help] }),
})
add({
  id: "cmd_sound_off",
  label: { bn: "সাউন্ড বন্ধ", en: "Mute" },
  phrases: ["mute", "মিউট", "সাউন্ড বন্ধ", "sound off", "turn off sound", "আওয়াজ বন্ধ", "শব্দ বন্ধ", "mute sound"],
  priority: 1.5,
  build: ({ L }) => ({ text: L("🔇 সাউন্ড বন্ধ করলাম।", "🔇 Sound muted."), commands: ["sound:off"] }),
})
add({
  id: "cmd_sound_on",
  label: { bn: "সাউন্ড চালু", en: "Unmute" },
  phrases: ["unmute", "আনমিউট", "সাউন্ড চালু", "sound on", "turn on sound", "আওয়াজ চালু", "শব্দ চালু"],
  priority: 1.6,
  build: ({ L }) => ({ text: L("🔊 সাউন্ড চালু করলাম।", "🔊 Sound on."), commands: ["sound:on"] }),
})
add({
  id: "nav",
  label: { bn: "নেভিগেশন", en: "Navigate" },
  phrases: ["go to", "goto", "scroll to", "take me to", "নিয়ে যাও", "নিয়ে চল", "নিয়ে চলো", "যাও", "সেকশনে", "section এ", "open section", "show me the", "jump to", "navigate to"],
  priority: 4.5,
  build: ({ L, query, lang }) => {
    const q = query.toLowerCase()
    const sec = SECTIONS.find((s) => s.words.some((w) => q.includes(w.toLowerCase())))
    if (!sec) {
      return {
        text: L("কোন সেকশনে যেতে চান? 👇", "Which section would you like to jump to? 👇"),
        suggestions: SECTIONS.slice(1).map((s) => `${lang === "bn" ? "যাও" : "Go to"} ${s.label[lang]}`),
      }
    }
    return {
      text: L(`📍 **${sec.label.bn}** সেকশনে নিয়ে যাচ্ছি…`, `📍 Taking you to **${sec.label.en}**…`),
      commands: [`scroll:${sec.id}`],
      suggestions: [S(L).help],
    }
  },
})

if (!FEATURES.siteCommands) {
  for (let i = INTENTS.length - 1; i >= 0; i--) if (INTENTS[i].id.startsWith("cmd_")) INTENTS.splice(i, 1)
}

/* ═════════════════════════ matching engine ═════════════════════════ */

function normalize(s: string): string {
  let t = s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
  t = t.replace(/(\p{L})\.(\p{L})/gu, "$1$2").replace(/(\p{L})\.(\p{L})/gu, "$1$2") // node.js → nodejs
  t = t.replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim()
  return t
}

function lev(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  const d: number[][] = []
  for (let i = 0; i <= a.length; i++) {
    d[i] = [i]
    for (let j = 1; j <= b.length; j++) {
      if (i === 0) { d[i][j] = j; continue }
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1) // transposition
    }
  }
  return d[a.length][b.length]
}

interface Prepared { norm: string; tokens: string[] }
const prepare = (text: string): Prepared => {
  const norm = normalize(text)
  return { norm, tokens: norm.split(" ").filter(Boolean) }
}

/** Everyday words that are one typo away from a keyword — they must never be "corrected" into it. */
const NO_FUZZY = new Set(["change", "changes", "changed", "here", "still", "stills", "contract", "contracts", "presume", "prince", "skull", "worked", "words", "wording"])

/** token-level match: exact, prefix (inflection), or typo (edit distance) */
function tokenMatch(ut: string, pt: string): 0 | 1 | 2 {
  if (ut === pt) return 1
  if (pt.length >= 4 && ut.startsWith(pt) && ut.length - pt.length <= 3) return 1
  if (NO_FUZZY.has(ut)) return 0
  const max = pt.length >= 9 ? 2 : pt.length >= 5 ? 1 : 0
  if (max && lev(ut, pt, max) <= max) return 2
  return 0
}

interface PhraseMatch { fuzzy: boolean; pos: number; compact?: boolean }
const phraseCache = new Map<string, { norm: string; tokens: string[]; bn: boolean }>()
function matchPhrase(p: Prepared, phrase: string): PhraseMatch | null {
  let c = phraseCache.get(phrase)
  if (!c) {
    const norm = normalize(phrase)
    c = { norm, tokens: norm.split(" ").filter(Boolean), bn: hasBangla(norm) }
    phraseCache.set(phrase, c)
  }
  if (!c.norm) return null
  if (c.bn) {
    const i = p.norm.indexOf(c.norm)
    if (i >= 0) return { fuzzy: false, pos: i }
    const j = p.norm.replace(/ /g, "").indexOf(c.norm.replace(/ /g, ""))
    return j >= 0 && c.norm.replace(/ /g, "").length >= 4 ? { fuzzy: false, pos: j } : null
  }
  const pt = c.tokens
  for (let i = 0; i + pt.length <= p.tokens.length; i++) {
    let fuzzy = false
    let ok = true
    for (let k = 0; k < pt.length; k++) {
      const m = tokenMatch(p.tokens[i + k], pt[k])
      if (!m) { ok = false; break }
      if (m === 2) fuzzy = true
    }
    if (ok) return { fuzzy, pos: i }
  }
  // "next js" ↔ "nextjs", "e commerce" ↔ "ecommerce"
  const compact = c.norm.replace(/ /g, "")
  if (pt.length > 1 && compact.length >= 5 && p.tokens.some((t) => t === compact)) return { fuzzy: false, pos: 0, compact: true }
  return null
}

const phraseWeight = (phrase: string) => {
  const len = Math.min(phrase.length, 18)
  return 1 + len * 0.12 + (/\s/.test(phrase) ? 1 : 0)
}

interface Scored { intent: Intent; score: number; matched: string[]; pos: number }
function scoreAll(p: Prepared): Scored[] {
  const out: Scored[] = []
  for (const intent of INTENTS) {
    const raw: { w: number; phrase: string; pos: number; key: string }[] = []
    const run = (list: string[] | undefined, factor: number) =>
      list?.forEach((ph) => {
        const m = matchPhrase(p, ph)
        if (m) raw.push({ w: (phraseWeight(ph) - (m.compact ? 1 : 0)) * (m.fuzzy ? 0.65 : 1) * factor, phrase: ph, pos: m.pos, key: normalize(ph).replace(/ /g, "") })
      })
    run(intent.phrases, 1)
    run(intent.weak, 0.4)
    if (!raw.length) continue
    // the same word matched by several variants ("open it" / "openit", "project" / "projects") counts once
    raw.sort((a, b) => b.w - a.w)
    const hits: typeof raw = []
    for (const h of raw) {
      if (!hits.some((k) => k.pos === h.pos && (k.key.startsWith(h.key) || h.key.startsWith(k.key)))) hits.push(h)
    }
    const score = hits.slice(0, 3).reduce((s, h) => s + h.w, 0) + (intent.priority ?? 0)
    out.push({ intent, score, matched: hits.map((h) => h.phrase), pos: Math.min(...hits.map((h) => h.pos)) })
  }
  return out.sort((a, b) => b.score - a.score)
}

/* ═════════════════════════ language ═════════════════════════ */

const BANGLISH = /\b(ki|kemon|kmn|achen|acho|tomar|tumi|apni|apnar|koto|kothay|kothai|koro|korben|kore|dao|din|bolen|bolo|jante|jani|amar|ami|ache|nai|valo|bhalo|dhonnobad|dhonyobad|kaj|kam|ke|keno|kivabe|kibhabe|korte|chai|lagbe|pari)\b/i

function detectLang(text: string, prev: Context): Lang {
  if (prev.pref !== "auto") return prev.pref
  if (hasBangla(text) || BANGLISH.test(text)) return "bn"
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (words.length >= 3 && /[a-z]/i.test(text)) return "en"
  return prev.lang // single keywords keep the current language
}

/* ═════════════════════════ public API ═════════════════════════ */

export const createContext = (lang: Lang = "bn"): Context => ({ lang, pref: "auto", turns: 0, fallbacks: 0 })

const mkBuild = (lang: Lang, ctx: Context, query: string, matched: string[]): BuildCtx => ({
  lang, ctx, query, matched, L: (bn, en) => (lang === "bn" ? bn : en),
})

export function welcome(ctx: Context): Reply {
  const { lang } = ctx
  const L = (bn: string, en: string) => (lang === "bn" ? bn : en)
  return {
    text: L(
      `আসসালামু আলাইকুম! 👋\n\nআমি **${site.name}**-এর Virtual Assistant। তার স্কিল, প্রজেক্ট, অভিজ্ঞতা বা যোগাযোগ — যা জানতে চান জিজ্ঞাসা করুন।`,
      `Hi there! 👋\n\nI'm the virtual assistant of **${site.name}**. Ask me about his skills, projects, experience or how to get in touch.`,
    ),
    suggestions: quickRepliesFor(lang),
    actions: [],
    commands: [],
    intent: "welcome",
    confidence: 1,
  }
}

const MIN_SCORE = 1.2
const MORE = ["আরও", "আরো", "more", "details", "বিস্তারিত", "আর কি", "আর কী", "what else", "tell me more", "বিস্তারিত বলো", "বিস্তারিত বলুন", "elaborate", "next", "পরেরটা", "আরও বলুন", "আরও জানতে চাই", "aro", "aro bolun"]
const NAME_RE = /(?:my name is|call me|i am called|আমার নাম)\s+([\p{L}\p{M}][\p{L}\p{M} ]{1,24})/iu

export function reply(input: string, prev: Context): { reply: Reply; ctx: Context } {
  const text = input.trim().slice(0, 300)
  const ctx: Context = { ...prev, turns: prev.turns + 1 }
  ctx.lang = detectLang(text, prev)
  const lang = ctx.lang
  const L = (bn: string, en: string) => (lang === "bn" ? bn : en)
  const finish = (a: Ans, id: string, confidence: number, keepFallbacks = false): { reply: Reply; ctx: Context } => {
    ctx.lastIntent = id
    if (!keepFallbacks) ctx.fallbacks = 0
    return {
      reply: { text: a.text, suggestions: a.suggestions ?? [], actions: a.actions ?? [], commands: a.commands ?? [], intent: id, confidence },
      ctx,
    }
  }

  // "my name is …"
  const nm = text.match(NAME_RE)
  if (nm) {
    const name = nm[1].trim().split(/\s+/).slice(0, 3).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")
    ctx.name = name
    const s = S(L)
    return finish(
      { text: L(`আপনার সাথে পরিচিত হয়ে ভালো লাগল, **${name}**! 😊 কীভাবে সাহায্য করতে পারি?`, `Nice to meet you, **${name}**! 😊 How can I help?`), suggestions: [s.about, s.skills, s.projects, s.contact] },
      "name", 1,
    )
  }

  const p = prepare(text)
  if (!p.tokens.length) return finish(fallbackAns(ctx, text, []), "fallback", 0, true)

  // follow-up: "tell me more"
  if (p.tokens.length <= 4 && ctx.lastIntent) {
    const isMore = MORE.some((m) => matchPhrase(p, m))
    const last = INTENTS.find((i) => i.id === ctx.lastIntent)
    if (isMore && last?.more) return finish(last.more(mkBuild(lang, ctx, text, [])), last.id, 0.9)
    if (isMore && last) {
      const s = S(L)
      return finish({ text: L("আর কী জানতে চান? 👇", "What else would you like to know? 👇"), suggestions: [s.projects, s.skills, s.contact, s.hire] }, last.id, 0.6)
    }
  }

  const scored = scoreAll(p)
  const top = scored[0]
  if (!top || top.score < MIN_SCORE) {
    ctx.fallbacks += 1
    const near = scored.slice(0, 3).map((x) => x.intent).filter((i) => !i.id.startsWith("cmd_"))
    return finish(fallbackAns(ctx, text, near), "fallback", top ? top.score / MIN_SCORE : 0, true)
  }

  // two distinct topics in one message ("skills and contact")
  // two topics are answered together only when the message links them ("and", "আর", "&", a comma …)
  const joined = /(?:^|\s)(?:and|plus|also|with|আর|এবং|সাথে|ও|এছাড়া|আবার)(?:\s|$)|[&+,،]/i.test(text)
  const second = scored.find((x) => x !== top && x.intent.id !== top.intent.id)
  if (joined && second && second.score >= 1.5 && top.score >= 1.5 && second.score >= top.score * 0.5 && !isBasic(top.intent) && !isBasic(second.intent)) {
    const pair = [top, second].sort((a, b) => a.pos - b.pos)
    const parts = pair.map((x) => x.intent.build(mkBuild(lang, ctx, text, x.matched)))
    return finish(
      {
        text: parts.map((x) => x.text).join("\n\n━━━━━━━━━━\n\n"),
        suggestions: parts[parts.length - 1].suggestions,
        actions: dedupe(parts.flatMap((x) => x.actions ?? [])).slice(0, 5),
        commands: parts.flatMap((x) => x.commands ?? []),
      },
      pair[1].intent.id, 0.7,
    )
  }

  const ans = top.intent.build(mkBuild(lang, ctx, text, top.matched))
  return finish(ans, top.intent.id, Math.min(1, top.score / 4))
}

const isBasic = (i: Intent) => ["greeting", "thanks", "bye", "how_are_you", "help", "identity_bot", "nav"].includes(i.id) || i.id.startsWith("cmd_")
const dedupe = (a: Action[]) => a.filter((x, i) => a.findIndex((y) => y.label === x.label) === i)

function fallbackAns(ctx: Context, text: string, near: Intent[]): Ans {
  const lang = ctx.lang
  const L = (bn: string, en: string) => (lang === "bn" ? bn : en)
  const s = S(L)
  const chips = near.length ? near.map((i) => i.label[lang]) : [s.about, s.skills, s.projects, s.contact]
  const strong = ctx.fallbacks >= 2
  return {
    text: L(
      `দুঃখিত! 😅 আপনার প্রশ্নটি পুরোপুরি বুঝতে পারিনি।${near.length ? "\n\nআপনি কি এগুলোর কোনোটা জানতে চাচ্ছেন?" : "\n\nআমি এসব বিষয়ে সাহায্য করতে পারি:\n" + bullets(["Tonoy-এর পরিচয়, স্কিল ও অভিজ্ঞতা", "প্রজেক্ট, ব্লগ ও রেজিউমে", "যোগাযোগ ও ফ্রিল্যান্স কাজ"])}\n\n${strong ? "👇 প্রশ্নটি সরাসরি Tonoy-কে পাঠিয়ে দিন — তিনিই সবচেয়ে ভালো উত্তর দিতে পারবেন।" : "অথবা নিচের বাটনে চাপ দিন।"}`,
      `Sorry! 😅 I didn't quite get that.${near.length ? "\n\nDid you mean one of these?" : "\n\nI can help with:\n" + bullets(["Tonoy's profile, skills and experience", "Projects, blog and résumé", "Contact and freelance work"])}\n\n${strong ? "👇 Send your question straight to Tonoy — he can answer best." : "Or tap one of the buttons below."}`,
    ),
    suggestions: chips,
    actions: [
      { label: L("Tonoy-কে প্রশ্ন পাঠান", "Ask Tonoy directly"), href: mailto("Question — via portfolio chat", text) },
      { label: "WhatsApp", href: waLink(text ? `Hi Tonoy, ${text}` : undefined) },
    ],
  }
}

/* ═════════════════════════ legacy API (drop-in for the old chatknowlage.ts) ═════════════════════════ */

let legacyCtx = createContext("bn")
export const fallback = fallbackAns(createContext("bn"), "", []).text
export function getReply(userText: string): string {
  const r = reply(userText, legacyCtx)
  legacyCtx = r.ctx
  return r.reply.text
}
export const resetChat = () => { legacyCtx = createContext("bn") }
