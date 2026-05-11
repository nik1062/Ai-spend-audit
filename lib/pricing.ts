// Pricing data verified as of May 2026
// Sources documented in PRICING_DATA.md

export type ToolId =
  | "cursor"
  | "github_copilot"
  | "claude"
  | "chatgpt"
  | "anthropic_api"
  | "openai_api"
  | "gemini"
  | "windsurf";

export type UseCase = "coding" | "writing" | "data" | "research" | "mixed";

export interface Plan {
  id: string;
  name: string;
  pricePerSeat: number; // monthly, per seat
  minSeats?: number;
  maxSeats?: number;
  features: string[];
  bestFor: UseCase[];
}

export interface Tool {
  id: ToolId;
  name: string;
  category: "coding" | "general" | "api";
  plans: Plan[];
  officialPricingUrl: string;
}

export const TOOLS: Record<ToolId, Tool> = {
  cursor: {
    id: "cursor",
    name: "Cursor",
    category: "coding",
    officialPricingUrl: "https://www.cursor.com/pricing",
    plans: [
      {
        id: "hobby",
        name: "Hobby",
        pricePerSeat: 0,
        features: ["2000 completions/mo", "50 slow requests"],
        bestFor: ["coding"],
      },
      {
        id: "pro",
        name: "Pro",
        pricePerSeat: 20,
        features: ["Unlimited completions", "500 fast requests", "10 o1 uses/day"],
        bestFor: ["coding"],
      },
      {
        id: "business",
        name: "Business",
        pricePerSeat: 40,
        minSeats: 1,
        features: ["Everything Pro", "Team features", "SSO", "Admin dashboard"],
        bestFor: ["coding"],
      },
      {
        id: "enterprise",
        name: "Enterprise",
        pricePerSeat: 100, // estimated enterprise floor
        minSeats: 20,
        features: ["Custom contracts", "SLA", "Dedicated support"],
        bestFor: ["coding"],
      },
    ],
  },
  github_copilot: {
    id: "github_copilot",
    name: "GitHub Copilot",
    category: "coding",
    officialPricingUrl: "https://github.com/features/copilot#pricing",
    plans: [
      {
        id: "individual",
        name: "Individual",
        pricePerSeat: 10,
        features: ["Code completions", "Chat in IDE", "CLI support"],
        bestFor: ["coding"],
      },
      {
        id: "business",
        name: "Business",
        pricePerSeat: 19,
        minSeats: 1,
        features: ["Everything Individual", "Policy management", "Audit logs"],
        bestFor: ["coding"],
      },
      {
        id: "enterprise",
        name: "Enterprise",
        pricePerSeat: 39,
        minSeats: 1,
        features: ["Everything Business", "Copilot Workspace", "Fine-tuning"],
        bestFor: ["coding"],
      },
    ],
  },
  claude: {
    id: "claude",
    name: "Claude",
    category: "general",
    officialPricingUrl: "https://www.anthropic.com/pricing",
    plans: [
      {
        id: "free",
        name: "Free",
        pricePerSeat: 0,
        features: ["Limited messages", "Claude 3.5 Haiku"],
        bestFor: ["writing", "research", "mixed"],
      },
      {
        id: "pro",
        name: "Pro",
        pricePerSeat: 20,
        features: ["5x more usage", "Priority access", "Projects"],
        bestFor: ["writing", "research", "mixed", "data"],
      },
      {
        id: "max",
        name: "Max",
        pricePerSeat: 100,
        features: ["20x Pro usage", "Opus 4 access", "Extended thinking"],
        bestFor: ["research", "data"],
      },
      {
        id: "team",
        name: "Team",
        pricePerSeat: 30,
        minSeats: 1,
        features: ["Pro features for teams", "Shared Projects", "Admin console"],
        bestFor: ["writing", "mixed"],
      },
      {
        id: "enterprise",
        name: "Enterprise",
        pricePerSeat: 60, // estimated enterprise floor per seat
        minSeats: 10,
        features: ["Custom limits", "SSO", "SLA", "Data residency"],
        bestFor: ["mixed", "data"],
      },
      {
        id: "api",
        name: "API Direct",
        pricePerSeat: 0, // usage-based
        features: ["Pay per token", "Full model access"],
        bestFor: ["coding", "data"],
      },
    ],
  },
  chatgpt: {
    id: "chatgpt",
    name: "ChatGPT",
    category: "general",
    officialPricingUrl: "https://openai.com/chatgpt/pricing",
    plans: [
      {
        id: "free",
        name: "Free",
        pricePerSeat: 0,
        features: ["GPT-4o mini", "Limited GPT-4o"],
        bestFor: ["writing", "research"],
      },
      {
        id: "plus",
        name: "Plus",
        pricePerSeat: 20,
        features: ["GPT-4o", "DALL-E 3", "Advanced Data Analysis"],
        bestFor: ["writing", "research", "mixed"],
      },
      {
        id: "team",
        name: "Team",
        pricePerSeat: 30,
        minSeats: 2,
        features: ["Everything Plus", "Workspace", "Admin console", "No training on data"],
        bestFor: ["writing", "mixed"],
      },
      {
        id: "enterprise",
        name: "Enterprise",
        pricePerSeat: 60,
        minSeats: 10,
        features: ["Unlimited GPT-4o", "Custom limits", "SSO", "SLA"],
        bestFor: ["mixed", "data"],
      },
      {
        id: "api",
        name: "API Direct",
        pricePerSeat: 0,
        features: ["Pay per token", "Full model access"],
        bestFor: ["coding", "data"],
      },
    ],
  },
  anthropic_api: {
    id: "anthropic_api",
    name: "Anthropic API",
    category: "api",
    officialPricingUrl: "https://www.anthropic.com/pricing#anthropic-api",
    plans: [
      {
        id: "payg",
        name: "Pay as you go",
        pricePerSeat: 0,
        features: [
          "Claude Haiku 3.5: $0.80/$4 per 1M tokens",
          "Claude Sonnet 4: $3/$15 per 1M tokens",
          "Claude Opus 4: $15/$75 per 1M tokens",
        ],
        bestFor: ["coding", "data"],
      },
    ],
  },
  openai_api: {
    id: "openai_api",
    name: "OpenAI API",
    category: "api",
    officialPricingUrl: "https://openai.com/api/pricing",
    plans: [
      {
        id: "payg",
        name: "Pay as you go",
        pricePerSeat: 0,
        features: [
          "GPT-4o mini: $0.15/$0.60 per 1M tokens",
          "GPT-4o: $2.50/$10 per 1M tokens",
          "o3: $10/$40 per 1M tokens",
        ],
        bestFor: ["coding", "data"],
      },
    ],
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    category: "general",
    officialPricingUrl: "https://gemini.google.com/advanced",
    plans: [
      {
        id: "free",
        name: "Free",
        pricePerSeat: 0,
        features: ["Gemini 1.5 Flash", "Limited usage"],
        bestFor: ["writing", "research"],
      },
      {
        id: "advanced",
        name: "Advanced (Google One AI Premium)",
        pricePerSeat: 20,
        features: ["Gemini Ultra", "2TB storage", "Google Workspace integration"],
        bestFor: ["writing", "research", "mixed"],
      },
      {
        id: "business",
        name: "Gemini for Workspace Business",
        pricePerSeat: 30,
        minSeats: 1,
        features: ["Gemini in Gmail/Docs/Sheets", "Admin controls"],
        bestFor: ["writing", "mixed"],
      },
      {
        id: "api",
        name: "API (Google AI / Vertex)",
        pricePerSeat: 0,
        features: ["Pay per token", "Gemini Flash free tier"],
        bestFor: ["coding", "data"],
      },
    ],
  },
  windsurf: {
    id: "windsurf",
    name: "Windsurf",
    category: "coding",
    officialPricingUrl: "https://windsurf.com/pricing",
    plans: [
      {
        id: "free",
        name: "Free",
        pricePerSeat: 0,
        features: ["Limited credits", "Basic models"],
        bestFor: ["coding"],
      },
      {
        id: "pro",
        name: "Pro",
        pricePerSeat: 15,
        features: ["Unlimited Flows", "Priority models", "Advanced features"],
        bestFor: ["coding"],
      },
      {
        id: "teams",
        name: "Teams",
        pricePerSeat: 35,
        minSeats: 2,
        features: ["Pro features", "Team management", "Analytics"],
        bestFor: ["coding"],
      },
    ],
  },
};

export function getPlan(toolId: ToolId, planId: string): Plan | undefined {
  return TOOLS[toolId]?.plans.find((p) => p.id === planId);
}

export function getAllTools(): Tool[] {
  return Object.values(TOOLS);
}
