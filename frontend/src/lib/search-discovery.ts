export type WellKnownEntity = {
  label: string;
  description: string;
  url: string;
  domain: string;
};

export const WELL_KNOWN_ENTITIES: Record<string, WellKnownEntity> = {
  amazon: { label: "Amazon", description: "E-commerce company", url: "https://www.amazon.com", domain: "amazon.com" },
  google: { label: "Google", description: "Technology company", url: "https://www.google.com", domain: "google.com" },
  youtube: { label: "YouTube", description: "Video sharing company", url: "https://www.youtube.com", domain: "youtube.com" },
  facebook: { label: "Facebook", description: "Social networking platform", url: "https://www.facebook.com", domain: "facebook.com" },
  instagram: { label: "Instagram", description: "Photo & video sharing", url: "https://www.instagram.com", domain: "instagram.com" },
  twitter: { label: "Twitter / X", description: "Social media platform", url: "https://x.com", domain: "x.com" },
  reddit: { label: "Reddit", description: "Community discussion platform", url: "https://www.reddit.com", domain: "reddit.com" },
  linkedin: { label: "LinkedIn", description: "Professional networking", url: "https://www.linkedin.com", domain: "linkedin.com" },
  github: { label: "GitHub", description: "Code hosting platform", url: "https://github.com", domain: "github.com" },
  netflix: { label: "Netflix", description: "Streaming service", url: "https://www.netflix.com", domain: "netflix.com" },
  spotify: { label: "Spotify", description: "Music streaming service", url: "https://www.spotify.com", domain: "spotify.com" },
  wikipedia: { label: "Wikipedia", description: "Free encyclopedia", url: "https://www.wikipedia.org", domain: "wikipedia.org" },
  tiktok: { label: "TikTok", description: "Short-form video platform", url: "https://www.tiktok.com", domain: "tiktok.com" },
  whatsapp: { label: "WhatsApp", description: "Messaging app", url: "https://www.whatsapp.com", domain: "whatsapp.com" },
  telegram: { label: "Telegram", description: "Messaging platform", url: "https://telegram.org", domain: "telegram.org" },
  flipkart: { label: "Flipkart", description: "E-commerce platform", url: "https://www.flipkart.com", domain: "flipkart.com" },
  microsoft: { label: "Microsoft", description: "Technology company", url: "https://www.microsoft.com", domain: "microsoft.com" },
  apple: { label: "Apple", description: "Technology company", url: "https://www.apple.com", domain: "apple.com" },
  chatgpt: { label: "ChatGPT", description: "AI assistant by OpenAI", url: "https://chat.openai.com", domain: "openai.com" },
  claude: { label: "Claude", description: "AI assistant by Anthropic", url: "https://claude.ai", domain: "claude.ai" },
  perplexity: { label: "Perplexity AI", description: "AI answer engine", url: "https://www.perplexity.ai", domain: "perplexity.ai" },
  tesla: { label: "Tesla", description: "Electric vehicle company", url: "https://www.tesla.com", domain: "tesla.com" },
  disney: { label: "Disney+", description: "Streaming service", url: "https://www.disneyplus.com", domain: "disneyplus.com" },
  walmart: { label: "Walmart", description: "Retail corporation", url: "https://www.walmart.com", domain: "walmart.com" },
  ebay: { label: "eBay", description: "Online marketplace", url: "https://www.ebay.com", domain: "ebay.com" },
  twitch: { label: "Twitch", description: "Live streaming platform", url: "https://www.twitch.tv", domain: "twitch.tv" },
  pinterest: { label: "Pinterest", description: "Image sharing platform", url: "https://www.pinterest.com", domain: "pinterest.com" },
  zoom: { label: "Zoom", description: "Video communications", url: "https://zoom.us", domain: "zoom.us" },
  slack: { label: "Slack", description: "Business messaging platform", url: "https://slack.com", domain: "slack.com" },
  notion: { label: "Notion", description: "Productivity & notes", url: "https://www.notion.so", domain: "notion.so" },
  figma: { label: "Figma", description: "Design tool", url: "https://www.figma.com", domain: "figma.com" },
  stripe: { label: "Stripe", description: "Payment processing", url: "https://stripe.com", domain: "stripe.com" },
  airbnb: { label: "Airbnb", description: "Travel marketplace", url: "https://www.airbnb.com", domain: "airbnb.com" },
  uber: { label: "Uber", description: "Ride-hailing & delivery", url: "https://www.uber.com", domain: "uber.com" },
  meta: { label: "Meta", description: "Technology conglomerate", url: "https://about.meta.com", domain: "meta.com" },
};

export const POPULAR_SITE_KEYS = [
  "chatgpt",
  "google",
  "youtube",
  "github",
  "perplexity",
  "claude",
  "linkedin",
  "wikipedia",
] as const;

export function faviconUrl(domain: string, size = 64) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=${size}`;
}

export function getPopularSites() {
  return POPULAR_SITE_KEYS
    .map((key) => WELL_KNOWN_ENTITIES[key])
    .filter(Boolean);
}
