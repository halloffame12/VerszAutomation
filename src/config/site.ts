export const SITE = {
  name: "VERSZ",
  tagline: "Your business. Connected. Automated.",
  description:
    "Manage conversations, content and customer workflows across Instagram, Facebook and WhatsApp from one intelligent workspace.",
  supportEmail: "support@versz.app",
  salesEmail: "hello@versz.app",
} as const;

export type Plan = {
  key: string;
  name: string;
  price: string;
  cadence: string;
  summary: string;
  seats: string;
  accounts: string;
  workspaces: string;
  features: string[];
  cta: string;
  featured?: boolean;
  availability: "available" | "opening-soon";
};

export const PLANS: Plan[] = [
  {
    key: "free",
    name: "Free",
    price: "$0",
    cadence: "forever",
    summary: "For a single business getting its channels into one place.",
    seats: "3 seats",
    accounts: "3 connected accounts",
    workspaces: "1 workspace",
    features: [
      "Unified inbox for Instagram, Facebook and WhatsApp",
      "Manual publishing and scheduling",
      "Contacts and basic lead capture",
      "100 AI actions per month",
      "7-day activity history",
    ],
    cta: "Start free",
    availability: "available",
  },
  {
    key: "studio",
    name: "Studio",
    price: "$29",
    cadence: "per month",
    summary: "For growing teams running content, conversations and automation together.",
    seats: "10 seats",
    accounts: "10 connected accounts",
    workspaces: "3 workspaces",
    features: [
      "Everything in Free",
      "Automation workflows with execution history",
      "Approval steps and role-based permissions",
      "Full analytics on connected accounts",
      "2,000 AI actions per month",
      "90-day activity history",
    ],
    cta: "Start free, upgrade later",
    availability: "opening-soon",
    featured: true,
  },
  {
    key: "scale",
    name: "Scale",
    price: "$89",
    cadence: "per month",
    summary: "For agencies and multi-brand operators with heavier volume.",
    seats: "25 seats",
    accounts: "30 connected accounts",
    workspaces: "Unlimited workspaces",
    features: [
      "Everything in Studio",
      "Cross-workspace reporting",
      "Audit log export and retention controls",
      "Priority publishing queue",
      "10,000 AI actions per month",
      "Onboarding support",
    ],
    cta: "Talk to us",
    availability: "opening-soon",
  },
];

export const FAQS = [
  {
    question: "Which Meta APIs does VERSZ use?",
    answer:
      "VERSZ is built on the official Meta Graph API and WhatsApp Business Platform. Instagram publishing uses the Instagram Business account endpoints, Facebook publishing uses Page endpoints, and WhatsApp messaging uses the Cloud API with approved templates. We never use browser automation or scraped sessions.",
  },
  {
    question: "Why do some metrics show as unavailable?",
    answer:
      "Meta exposes different metrics per surface, account type and permission. When a metric is not reported for a connected account, VERSZ shows it as unavailable instead of estimating a number. Nothing on a dashboard is synthetic.",
  },
  {
    question: "How does WhatsApp messaging work outside 24 hours?",
    answer:
      "WhatsApp allows free-form replies for 24 hours after the customer's last message. Outside that window, you can only send pre-approved message templates. The composer enforces this and tells you when a template is required rather than failing silently at send time.",
  },
  {
    question: "Can I connect more than one business?",
    answer:
      "Yes. VERSZ is multi-tenant by design. Each workspace has its own connected accounts, team, contacts and automations. Team members can belong to several workspaces with different roles, and every query is scoped to the active workspace on the server.",
  },
  {
    question: "Who owns the content and customer data?",
    answer:
      "You do. VERSZ stores your content, contacts and conversation history so you can operate the business, and you can export or delete workspace data. Access tokens are encrypted at rest with AES-256-GCM and are never sent to the browser.",
  },
  {
    question: "Is billing live today?",
    answer:
      "Not yet. Every workspace is on the Free plan during early access and no card is required. Paid plans are published so you can see where the product is going; upgrades will open inside the app when billing is enabled.",
  },
];

export const MODULES = [
  {
    key: "publisher",
    index: "01",
    name: "Publisher",
    description:
      "Compose once, adapt per platform. Validate media, formats and limits before anything is sent to Meta.",
  },
  {
    key: "inbox",
    index: "02",
    name: "Unified Inbox",
    description:
      "Instagram, Messenger and WhatsApp conversations in one queue, with assignment and internal notes.",
  },
  {
    key: "automation",
    index: "03",
    name: "Automations",
    description:
      "Keyword replies, lead routing and follow-ups that map to real execution steps — with logs and loop guards.",
  },
  {
    key: "crm",
    index: "04",
    name: "CRM",
    description:
      "Turn a conversation into a contact, a contact into a lead, and a lead into revenue you can report on.",
  },
  {
    key: "ai",
    index: "05",
    name: "AI Studio",
    description:
      "Captions, replies and summaries with workspace-scoped limits and human approval before anything is published.",
  },
  {
    key: "analytics",
    index: "06",
    name: "Analytics",
    description:
      "Publishing performance, conversation volume and response time from real platform data — gaps shown honestly.",
  },
] as const;

export const PLAN_MATRIX = [
  { label: "Workspaces", free: "1", studio: "3", scale: "Unlimited" },
  { label: "Team seats", free: "3", studio: "10", scale: "25" },
  { label: "Connected accounts", free: "3", studio: "10", scale: "30" },
  { label: "Scheduled publishing", free: "Included", studio: "Included", scale: "Priority queue" },
  { label: "Unified inbox", free: "Included", studio: "Included", scale: "Included" },
  { label: "Automation workflows", free: "—", studio: "Included", scale: "Included" },
  { label: "CRM and leads", free: "Basic", studio: "Included", scale: "Included" },
  { label: "Analytics", free: "7 days", studio: "90 days", scale: "Custom retention" },
  { label: "AI actions", free: "100 / mo", studio: "2,000 / mo", scale: "10,000 / mo" },
  { label: "Audit log export", free: "—", studio: "—", scale: "Included" },
  { label: "Support", free: "Email", studio: "Email", scale: "Onboarding" },
] as const;

export const PLATFORM_CAPABILITIES = [
  {
    capability: "Account connection",
    instagram: "Business & Creator accounts",
    facebook: "Pages",
    whatsapp: "WhatsApp Business Platform",
  },
  {
    capability: "Single image post",
    instagram: "Supported",
    facebook: "Supported",
    whatsapp: "Media message",
  },
  {
    capability: "Carousel",
    instagram: "Up to 10 items",
    facebook: "Multi-photo post",
    whatsapp: "Not supported",
  },
  {
    capability: "Reels / video",
    instagram: "Reels & video",
    facebook: "Video & Reels",
    whatsapp: "Video message",
  },
  {
    capability: "Direct messaging",
    instagram: "Instagram messaging",
    facebook: "Messenger",
    whatsapp: "Cloud API",
  },
  {
    capability: "Free-form reply window",
    instagram: "Policy dependent",
    facebook: "Policy dependent",
    whatsapp: "24 hours",
  },
  {
    capability: "Template messages",
    instagram: "Not applicable",
    facebook: "Not applicable",
    whatsapp: "Required outside window",
  },
] as const;
