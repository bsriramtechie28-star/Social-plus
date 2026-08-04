"use client";

/* eslint-disable @typescript-eslint/no-namespace */
declare global {
  interface Window {
    google?: typeof google;
    SpeechRecognition?: BrowserSpeechRecognitionCtor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionCtor;
  }
}

import { type FormEvent, type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Code2,
  Compass,
  ExternalLink,
  Globe,
  Keyboard,
  MapPin,
  MapPinned,
  Mic,
  Navigation,
  Play,
  Square,
  Sparkles,
  UserRound,
} from "lucide-react";
import { api, API_BASE } from "@/lib/api";
import { saveRecentSearch } from "@/lib/search-history";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import { Book, PostOut, User } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import NebulaBackground from "@/components/backgrounds/NebulaBackground";
import SearchSuggestions from "@/components/search/SearchSuggestions";

/* ── Types ── */

type WorldKnowledgeResult = {
  title: string;
  description: string;
  url: string;
  source: string;
  image?: string;
  favicon?: string;
};

type WorldMapResult = {
  title: string;
  subtitle: string;
  latitude: number;
  longitude: number;
  source: string;
  openStreetMapUrl: string;
  googleMapsUrl: string;
};

type ResearchAnswer = {
  heading: string;
  abstract: string;
  url: string;
  source: string;
  image?: string;
  relatedTopics: { text: string; url: string }[];
};

type DictionaryResult = {
  word: string;
  phonetic?: string;
  meanings: { partOfSpeech: string; definitions: string[] }[];
  sourceUrl?: string;
};

type QAResult = {
  title: string;
  link: string;
  score: number;
  answerCount: number;
  tags: string[];
  source: string;
};

type SearchMediaResult = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  url: string;
  type: string;
};

type SearchImageResult = {
  id: string;
  image: string;
  thumbnail?: string;
  title: string;
  source: string;
  url: string;
};

type RelatedQuestion = {
  question: string;
  answer?: string;
  url?: string;
  source: string;
};

type EntityFact = {
  label: string;
  value: string;
  url?: string;
};

type EntityRelation = {
  label: string;
  name: string;
  url?: string;
};

type EntityTimelineEntry = {
  label: string;
  name: string;
  start?: string;
  end?: string;
  current?: boolean;
  url?: string;
};

type EntityProfileLink = {
  label: string;
  url: string;
  source: string;
};

type EntityProfile = {
  name: string;
  subtitle: string;
  summary: string;
  image?: string;
  source: string;
  facts: EntityFact[];
  relatedPeople: EntityRelation[];
  timeline: EntityTimelineEntry[];
  profiles: EntityProfileLink[];
};

const ENTITY_FACT_PRIORITY = [
  "Current team",
  "Current teams",
  "Position",
  "Occupation",
  "Born",
  "Birth place",
  "Citizenship",
  "Full name",
  "Children",
  "Siblings",
  "Parents",
  "Spouse",
] as const;

const ENTITY_PROFILE_PRIORITY = [
  "Official website",
  "Instagram",
  "X",
  "Facebook",
  "YouTube",
  "Wikipedia",
] as const;

function getEntityFactPriority(label: string) {
  const normalizedLabel = label.trim().toLowerCase();
  const priority = ENTITY_FACT_PRIORITY.findIndex((item) => item.toLowerCase() === normalizedLabel);
  return priority === -1 ? ENTITY_FACT_PRIORITY.length : priority;
}

function sortEntityFacts(facts: EntityFact[]) {
  return [...facts].sort((left, right) => {
    const priorityDelta = getEntityFactPriority(left.label) - getEntityFactPriority(right.label);
    if (priorityDelta !== 0) return priorityDelta;
    return left.label.localeCompare(right.label);
  });
}

function sortEntityProfiles(profiles: EntityProfileLink[]) {
  return [...profiles].sort((left, right) => {
    const leftIndex = ENTITY_PROFILE_PRIORITY.findIndex((item) => item.toLowerCase() === left.label.toLowerCase());
    const rightIndex = ENTITY_PROFILE_PRIORITY.findIndex((item) => item.toLowerCase() === right.label.toLowerCase());
    const priorityDelta =
      (leftIndex === -1 ? ENTITY_PROFILE_PRIORITY.length : leftIndex)
      - (rightIndex === -1 ? ENTITY_PROFILE_PRIORITY.length : rightIndex);
    if (priorityDelta !== 0) return priorityDelta;
    return left.label.localeCompare(right.label);
  });
}

function formatTimelineRange(entry: EntityTimelineEntry) {
  const start = entry.start?.trim();
  const end = entry.current ? "Present" : entry.end?.trim();

  if (start && end) return `${start} - ${end}`;
  if (start) return `${start} - Present`;
  if (end) return end;
  if (entry.current) return "Current";
  return "Timeline";
}

function TranslateSwitchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="2.75"
        y="2.75"
        width="8.5"
        height="8.5"
        rx="2.5"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect
        x="12.75"
        y="12.75"
        width="8.5"
        height="8.5"
        rx="2.5"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <text
        x="7"
        y="8.8"
        textAnchor="middle"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="5.8"
        fontWeight="700"
        fill="currentColor"
      >
        A
      </text>
      <text
        x="17"
        y="18.8"
        textAnchor="middle"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="5.2"
        fontWeight="700"
        fill="currentColor"
      >
        文
      </text>
      <path
        d="M12.6 5.5h5m0 0-1.6-1.6m1.6 1.6-1.6 1.6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.4 18.5h-5m0 0 1.6-1.6m-1.6 1.6 1.6 1.6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const SWIFTUI_TOUCH_BUTTON_STYLE = {
  WebkitTapHighlightColor: "transparent",
  WebkitTouchCallout: "none" as const,
  WebkitUserSelect: "none" as const,
  touchAction: "manipulation" as const,
  transform: "translateZ(0)",
  willChange: "transform, filter, box-shadow",
};

const SWIFTUI_PRESS_CLASS = "select-none transform-gpu transition-[transform,background-color,border-color,box-shadow,filter,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.94]";
const SWIFTUI_SOFT_PRESS_CLASS = `${SWIFTUI_PRESS_CLASS} active:brightness-110`;
const SWIFTUI_KEY_PRESS_CLASS = "select-none transform-gpu transition-[transform,background-color,border-color,box-shadow,filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.92]";

type CountryFlagCode = "us" | "in" | "es" | "fr";

const LANGUAGE_FLAG_COUNTRIES: Record<LanguageOption["code"], CountryFlagCode> = {
  en: "us",
  hi: "in",
  te: "in",
  ta: "in",
  kn: "in",
  ml: "in",
  es: "es",
  fr: "fr",
};

function LanguageFlagMark({
  code,
  className,
}: {
  code: LanguageOption["code"];
  className?: string;
}) {
  const country = LANGUAGE_FLAG_COUNTRIES[code] || "us";

  return (
    <span className={`relative inline-flex overflow-hidden rounded-full ring-1 ring-white/18 ${className || ""}`}>
      {country === "us" && (
        <>
          <span className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,#C11F39_0,#C11F39_14%,#F8FAFC_14%,#F8FAFC_28%)]" />
          <span className="absolute left-0 top-0 h-[58%] w-[48%] bg-[#1D4ED8]" />
          <span className="absolute left-[12%] top-[17%] h-[13%] w-[13%] rounded-full bg-white shadow-[6px_0_0_rgba(255,255,255,0.95),0_6px_0_rgba(255,255,255,0.95),6px_6px_0_rgba(255,255,255,0.95)]" />
        </>
      )}
      {country === "es" && (
        <>
          <span className="absolute inset-0 bg-[linear-gradient(to_bottom,#B91C1C_0,#B91C1C_27%,#FACC15_27%,#FACC15_73%,#B91C1C_73%,#B91C1C_100%)]" />
          <span className="absolute left-[23%] top-[34%] h-[30%] w-[12%] rounded-full bg-[#92400E]/80" />
        </>
      )}
      {country === "fr" && (
        <span className="absolute inset-0 bg-[linear-gradient(to_right,#2563EB_0,#2563EB_33%,#F8FAFC_33%,#F8FAFC_66%,#EF4444_66%,#EF4444_100%)]" />
      )}
      {country === "in" && (
        <>
          <span className="absolute inset-0 bg-[linear-gradient(to_bottom,#F59E0B_0,#F59E0B_33%,#F8FAFC_33%,#F8FAFC_66%,#22C55E_66%,#22C55E_100%)]" />
          <span className="absolute left-1/2 top-1/2 h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#2563EB]/85" />
          <span className="absolute left-1/2 top-1/2 h-[2px] w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2563EB]" />
        </>
      )}
    </span>
  );
}

function ClearTranslateIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="2.35"
        y="2.35"
        width="8.95"
        height="8.95"
        rx="2.65"
        fill="#FFB83D"
        stroke="#FFE4A4"
        strokeWidth="1"
      />
      <rect
        x="12.7"
        y="12.7"
        width="8.95"
        height="8.95"
        rx="2.65"
        fill="#4CC9FF"
        stroke="#C7F1FF"
        strokeWidth="1"
      />
      <text
        x="6.85"
        y="10.7"
        textAnchor="middle"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="12.8"
        fontWeight="900"
        fill="#FFFFFF"
      >
        A
      </text>
      <text
        x="17.15"
        y="20.55"
        textAnchor="middle"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="12.4"
        fontWeight="900"
        fill="#FFFFFF"
      >
        文
      </text>
      <path
        d="M11.1 6.4c2.1-2 4.9-2.2 7.2-1m0 0-1.3-1.5m1.3 1.5-2 0.4"
        stroke="#8B7DFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.9 17.6c-2.1 2-4.9 2.2-7.2 1m0 0 1.3 1.5m-1.3-1.5 2-0.4"
        stroke="#8B7DFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type WorldSearchPayload = {
  knowledgeResults: WorldKnowledgeResult[];
  mapResults: WorldMapResult[];
  researchAnswer?: ResearchAnswer;
  dictionary?: DictionaryResult;
  qaResults: QAResult[];
  mediaResults: SearchMediaResult[];
  imageResults: SearchImageResult[];
  relatedQuestions: RelatedQuestion[];
  sources: string[];
  entityCategory?: string;
  entityProfile?: EntityProfile;
  suggestedSearches: string[];
};

type AIResearchPayload = {
  greeting: string;
  answer: string;
  resourceBriefs: { title: string; why: string; url: string; type: string }[];
  videoSuggestions: { title: string; why: string; youtubeQuery: string }[];
  nextSteps: { label: string; query: string; reason: string }[];
};

type SearchLocationContext = {
  source: "profile" | "browser";
  countryCode?: string;
  countryName?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  label?: string;
};

type LanguageOption = {
  code: string;
  label: string;
  nativeLabel: string;
};

type StoredLanguagePreference = {
  enabled: boolean;
  language: LanguageOption["code"];
  remember: boolean;
};

type SpeechPlaybackPurpose =
  | "default"
  | "announcement"
  | "listening"
  | "confirmation"
  | "summary";

type UiText = {
  searchPlaceholder: string;
  researchAssistant: string;
  researching: (query: string) => string;
  assistantHome: string;
  responsesEnabled: (languageLabel: string) => string;
  sourcesFound: (count: number) => string;
  loading: string;
  welcomeTitle: string;
  welcomeDescription: string;
  noResultsTitle: string;
  noResultsDescription: string;
  aiLoading: string;
  resourcesPicked: string;
  videosToWatch: string;
  exploreNext: string;
  exploreFurther: string;
  quickLinks: {
    web: string;
    news: string;
    maps: string;
    videos: string;
  };
  quickFacts: string;
  readMoreOn: (source: string) => string;
  definition: string;
  communityQa: string;
  votes: (count: number) => string;
  answers: (count: number) => string;
  places: string;
  map: string;
  directions: string;
  worldKnowledge: string;
  exploreTopic: string;
  posts: string;
  untitledPost: string;
  by: (name: string) => string;
  books: string;
  people: string;
  open: string;
  toggleLanguage: string;
  chooseLanguage: string;
  rememberLanguage: string;
  forgetLanguage: string;
};

type BrowserSpeechRecognitionResult = {
  transcript: string;
};

type BrowserSpeechRecognitionResultListItem = {
  isFinal: boolean;
  [index: number]: BrowserSpeechRecognitionResult;
};

type BrowserSpeechRecognitionEvent = {
  resultIndex: number;
  results: ArrayLike<BrowserSpeechRecognitionResultListItem>;
};

type BrowserSpeechRecognitionErrorEvent = {
  error?: string;
};

type BrowserSpeechRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type BrowserSpeechRecognitionCtor = new () => BrowserSpeechRecognition;

const EMPTY_AI: AIResearchPayload = {
  greeting: "",
  answer: "",
  resourceBriefs: [],
  videoSuggestions: [],
  nextSteps: [],
};

const EMPTY_WORLD: WorldSearchPayload = {
  knowledgeResults: [],
  mapResults: [],
  qaResults: [],
  mediaResults: [],
  imageResults: [],
  relatedQuestions: [],
  sources: [],
  entityProfile: undefined,
  suggestedSearches: [],
};

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்" },
  { code: "kn", label: "Kannada", nativeLabel: "ಕನ್ನಡ" },
  { code: "ml", label: "Malayalam", nativeLabel: "മലയാളം" },
  { code: "es", label: "Spanish", nativeLabel: "Español" },
  { code: "fr", label: "French", nativeLabel: "Français" },
];

const LANGUAGE_MENU_CODES = ["en", "hi", "es", "fr"] as const;

function isMenuLanguage(code: string): code is (typeof LANGUAGE_MENU_CODES)[number] {
  return (LANGUAGE_MENU_CODES as readonly string[]).includes(code);
}

const SEARCH_LANGUAGE_STORAGE_KEY = "dashboard_search_language_preference";

const LANGUAGE_SPEECH_CONFIG: Record<LanguageOption["code"], {
  lang: string;
  switchGreeting: string;
  voicePrefixes: string[];
  preferredVoiceNames?: string[];
  rate?: number;
  pitch?: number;
}> = {
  en: {
    lang: "en-US",
    switchGreeting: "English",
    voicePrefixes: ["en-US", "en-GB", "en"],
    preferredVoiceNames: [
      "aria",
      "jenny",
      "guy",
      "google us english",
      "samantha",
      "david",
      "zira",
    ],
    rate: 0.9,
    pitch: 0.86,
  },
  hi: {
    lang: "hi-IN",
    switchGreeting: "\u0939\u093f\u0902\u0926\u0940",
    voicePrefixes: ["hi-IN", "hi"],
    rate: 0.94,
    pitch: 0.94,
  },
  es: {
    lang: "es-ES",
    switchGreeting: "Espanol",
    voicePrefixes: ["es-ES", "es-MX", "es-US", "es"],
    rate: 0.93,
    pitch: 0.92,
  },
  te: {
    lang: "te-IN",
    switchGreeting: "\u0c24\u0c46\u0c32\u0c41\u0c17\u0c41",
    voicePrefixes: ["te-IN", "te"],
    rate: 0.95,
    pitch: 0.95,
  },
  ta: {
    lang: "ta-IN",
    switchGreeting: "\u0ba4\u0bae\u0bbf\u0bb4\u0bcd",
    voicePrefixes: ["ta-IN", "ta"],
    rate: 0.95,
    pitch: 0.95,
  },
  kn: {
    lang: "kn-IN",
    switchGreeting: "\u0c95\u0ca8\u0ccd\u0ca8\u0ca1",
    voicePrefixes: ["kn-IN", "kn"],
    rate: 0.95,
    pitch: 0.95,
  },
  ml: {
    lang: "ml-IN",
    switchGreeting: "\u0d2e\u0d32\u0d2f\u0d3e\u0d33\u0d02",
    voicePrefixes: ["ml-IN", "ml"],
    rate: 0.95,
    pitch: 0.95,
  },
  fr: {
    lang: "fr-FR",
    switchGreeting: "Francais",
    voicePrefixes: ["fr-FR", "fr-CA", "fr"],
    rate: 0.92,
    pitch: 0.9,
  },
};

const UI_TEXT: Record<LanguageOption["code"], UiText> = {
  en: {
    searchPlaceholder: "Ask me anything — I'll research it for you...",
    researchAssistant: "Research Assistant",
    researching: (query) => `Researching "${query}"`,
    assistantHome: "Your Personal Research Assistant",
    responsesEnabled: (languageLabel) => `Responses enabled in ${languageLabel}`,
    sourcesFound: (count) => `Found ${count} source${count === 1 ? "" : "s"} — AI is synthesizing the best answer for you`,
    loading: "Researching across the world for you...",
    welcomeTitle: "Hey! What would you like to learn about?",
    welcomeDescription: "I'll research it, explain it like a friend, and find the best resources for you.",
    noResultsTitle: "Hmm, I couldn't find much on that",
    noResultsDescription: "Try rephrasing or searching for something more specific!",
    aiLoading: "Let me look into this for you...",
    resourcesPicked: "Resources I picked for you",
    videosToWatch: "Videos you should watch",
    exploreNext: "What to explore next",
    exploreFurther: "Explore Further",
    quickLinks: {
      web: "Web",
      news: "News",
      maps: "Maps",
      videos: "Videos",
    },
    quickFacts: "Quick Facts",
    readMoreOn: (source) => `Read more on ${source}`,
    definition: "Definition",
    communityQa: "Community Q&A",
    votes: (count) => `${count} vote${count === 1 ? "" : "s"}`,
    answers: (count) => `${count} answer${count === 1 ? "" : "s"}`,
    places: "Places",
    map: "Map",
    directions: "Directions",
    worldKnowledge: "World Knowledge",
    exploreTopic: "Explore this topic.",
    posts: "Posts",
    untitledPost: "Untitled Post",
    by: (name) => `By ${name}`,
    books: "Books",
    people: "People",
    open: "Open",
    toggleLanguage: "Toggle language mode",
    chooseLanguage: "Choose response language",
    rememberLanguage: "Use this language as my future default",
    forgetLanguage: "Stop using this as my future default",
  },
  hi: {
    searchPlaceholder: "कुछ भी पूछिए — मैं आपके लिए खोज करूँगा...",
    researchAssistant: "रिसर्च असिस्टेंट",
    researching: (query) => `"${query}" पर शोध किया जा रहा है`,
    assistantHome: "आपका व्यक्तिगत रिसर्च असिस्टेंट",
    responsesEnabled: (languageLabel) => `${languageLabel} में उत्तर चालू हैं`,
    sourcesFound: (count) => `${count} स्रोत मिले — AI आपके लिए सबसे अच्छा उत्तर तैयार कर रहा है`,
    loading: "आपके लिए दुनिया भर में खोज की जा रही है...",
    welcomeTitle: "नमस्ते! आप क्या सीखना चाहते हैं?",
    welcomeDescription: "मैं इसे खोजूँगा, दोस्त की तरह समझाऊँगा, और आपके लिए सबसे अच्छे संसाधन ढूँढ़ूँगा।",
    noResultsTitle: "हम्म, इस पर ज्यादा नहीं मिला",
    noResultsDescription: "इसे दूसरे तरीके से लिखकर देखें या कुछ और खास खोजें!",
    aiLoading: "मैं आपके लिए इसे देख रहा हूँ...",
    resourcesPicked: "मैंने आपके लिए ये संसाधन चुने हैं",
    videosToWatch: "ये वीडियो देखें",
    exploreNext: "अगला क्या जानें",
    exploreFurther: "और आगे देखें",
    quickLinks: {
      web: "वेब",
      news: "समाचार",
      maps: "मैप्स",
      videos: "वीडियो",
    },
    quickFacts: "झटपट जानकारी",
    readMoreOn: (source) => `${source} पर और पढ़ें`,
    definition: "परिभाषा",
    communityQa: "कम्युनिटी प्रश्नोत्तर",
    votes: (count) => `${count} वोट`,
    answers: (count) => `${count} उत्तर`,
    places: "स्थान",
    map: "मैप",
    directions: "दिशाएँ",
    worldKnowledge: "विश्व ज्ञान",
    exploreTopic: "इस विषय को और देखें।",
    posts: "पोस्ट्स",
    untitledPost: "बिना शीर्षक की पोस्ट",
    by: (name) => `${name} द्वारा`,
    books: "किताबें",
    people: "लोग",
    open: "खोलें",
    toggleLanguage: "भाषा मोड बदलें",
    chooseLanguage: "उत्तर की भाषा चुनें",
    rememberLanguage: "इस भाषा को भविष्य के लिए डिफ़ॉल्ट बनाएं",
    forgetLanguage: "भविष्य के लिए इस डिफ़ॉल्ट भाषा को हटाएं",
  },
  te: {
    searchPlaceholder: "ఏదైనా అడగండి — మీ కోసం నేను పరిశోధిస్తాను...",
    researchAssistant: "రిసెర్చ్ అసిస్టెంట్",
    researching: (query) => `"${query}" పై పరిశోధిస్తోంది`,
    assistantHome: "మీ వ్యక్తిగత రిసెర్చ్ అసిస్టెంట్",
    responsesEnabled: (languageLabel) => `${languageLabel}లో సమాధానాలు ఆన్‌లో ఉన్నాయి`,
    sourcesFound: (count) => `${count} మూలాలు దొరికాయి — మీ కోసం ఉత్తమ సమాధానాన్ని AI సిద్ధం చేస్తోంది`,
    loading: "మీ కోసం ప్రపంచం అంతా పరిశోధిస్తోంది...",
    welcomeTitle: "హాయ్! మీరు ఏ విషయం నేర్చుకోవాలనుకుంటున్నారు?",
    welcomeDescription: "నేను దాన్ని పరిశోధించి, స్నేహితుడిలా వివరించి, మీకు మంచి వనరులను చూపిస్తాను.",
    noResultsTitle: "హ్మ్, దీనిపై ఎక్కువగా దొరకలేదు",
    noResultsDescription: "మరోలా వెతకండి లేదా కొంచెం స్పష్టంగా అడగండి!",
    aiLoading: "మీ కోసం దీన్ని చూస్తున్నాను...",
    resourcesPicked: "మీ కోసం నేను ఎంపిక చేసిన వనరులు",
    videosToWatch: "మీరు చూడాల్సిన వీడియోలు",
    exploreNext: "తర్వాత తెలుసుకోవాల్సింది",
    exploreFurther: "ఇంకా అన్వేషించండి",
    quickLinks: {
      web: "వెబ్",
      news: "వార్తలు",
      maps: "మ్యాప్స్",
      videos: "వీడియోలు",
    },
    quickFacts: "త్వరిత విషయాలు",
    readMoreOn: (source) => `${source}లో ఇంకా చదవండి`,
    definition: "వ్యాఖ్య",
    communityQa: "కమ్యూనిటీ ప్రశ్నలు & సమాధానాలు",
    votes: (count) => `${count} ఓట్లు`,
    answers: (count) => `${count} సమాధానాలు`,
    places: "ప్రదేశాలు",
    map: "మ్యాప్",
    directions: "దిశలు",
    worldKnowledge: "ప్రపంచ జ్ఞానం",
    exploreTopic: "ఈ విషయాన్ని మరింత అన్వేషించండి.",
    posts: "పోస్టులు",
    untitledPost: "శీర్షికలేని పోస్ట్",
    by: (name) => `${name} ద్వారా`,
    books: "పుస్తకాలు",
    people: "వ్యక్తులు",
    open: "తెరువు",
    toggleLanguage: "భాషా మోడ్ మార్చండి",
    chooseLanguage: "స్పందన భాషను ఎంచుకోండి",
    rememberLanguage: "ఈ భాషను భవిష్యత్తుకు డిఫాల్ట్‌గా వాడండి",
    forgetLanguage: "ఈ డిఫాల్ట్ భాషను భవిష్యత్తుకు ఆపండి",
  },
  ta: {
    searchPlaceholder: "எதை வேண்டுமானாலும் கேளுங்கள் — நான் உங்களுக்காக ஆராய்கிறேன்...",
    researchAssistant: "ஆராய்ச்சி உதவியாளர்",
    researching: (query) => `"${query}" பற்றி ஆராயப்படுகிறது`,
    assistantHome: "உங்கள் தனிப்பட்ட ஆராய்ச்சி உதவியாளர்",
    responsesEnabled: (languageLabel) => `${languageLabel} மொழியில் பதில்கள் இயக்கப்பட்டுள்ளன`,
    sourcesFound: (count) => `${count} ஆதாரங்கள் கிடைத்தன — உங்களுக்கான சிறந்த பதிலை AI தயாரிக்கிறது`,
    loading: "உங்களுக்காக உலகம் முழுவதும் ஆராயப்படுகிறது...",
    welcomeTitle: "வணக்கம்! நீங்கள் என்ன கற்றுக்கொள்ள விரும்புகிறீர்கள்?",
    welcomeDescription: "நான் அதை ஆராய்ந்து, நண்பரைப் போல விளக்கி, சிறந்த ஆதாரங்களை உங்களுக்குக் கண்டுபிடிப்பேன்.",
    noResultsTitle: "ஹூம், இதைப் பற்றி அதிகம் கிடைக்கவில்லை",
    noResultsDescription: "வேறு விதமாக எழுதிப் பாருங்கள் அல்லது இன்னும் குறிப்பாகத் தேடுங்கள்!",
    aiLoading: "இதைக் குறித்து நான் பார்த்து வருகிறேன்...",
    resourcesPicked: "நான் உங்களுக்காக தேர்ந்தெடுத்த ஆதாரங்கள்",
    videosToWatch: "நீங்கள் பார்க்க வேண்டிய வீடியோக்கள்",
    exploreNext: "அடுத்து தெரிந்துகொள்ளுங்கள்",
    exploreFurther: "மேலும் ஆராயுங்கள்",
    quickLinks: {
      web: "இணையம்",
      news: "செய்திகள்",
      maps: "வரைபடங்கள்",
      videos: "வீடியோக்கள்",
    },
    quickFacts: "விரைவு தகவல்கள்",
    readMoreOn: (source) => `${source} இல் மேலும் படிக்கவும்`,
    definition: "வரையறை",
    communityQa: "சமூக கேள்வி & பதில்கள்",
    votes: (count) => `${count} வாக்குகள்`,
    answers: (count) => `${count} பதில்கள்`,
    places: "இடங்கள்",
    map: "வரைபடை",
    directions: "வழிகாட்டல்",
    worldKnowledge: "உலக அறிவு",
    exploreTopic: "இந்த தலைப்பை மேலும் ஆராயுங்கள்.",
    posts: "பதிவுகள்",
    untitledPost: "தலைப்பில்லா பதிவு",
    by: (name) => `${name} எழுதியது`,
    books: "புத்தகங்கள்",
    people: "மக்கள்",
    open: "திறக்க",
    toggleLanguage: "மொழி முறையை மாற்றவும்",
    chooseLanguage: "பதில் மொழியைத் தேர்ந்தெடுக்கவும்",
    rememberLanguage: "இந்த மொழியை எதிர்கால இயல்புநிலையாக பயன்படுத்தவும்",
    forgetLanguage: "இந்த இயல்புநிலை மொழியை நீக்கவும்",
  },
  kn: {
    searchPlaceholder: "ಏನನ್ನಾದರೂ ಕೇಳಿ — ನಾನು ನಿಮ್ಮಿಗಾಗಿ ಹುಡುಕುತ್ತೇನೆ...",
    researchAssistant: "ಸಂಶೋಧನಾ ಸಹಾಯಕ",
    researching: (query) => `"${query}" ಬಗ್ಗೆ ಸಂಶೋಧಿಸಲಾಗುತ್ತಿದೆ`,
    assistantHome: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಸಂಶೋಧನಾ ಸಹಾಯಕ",
    responsesEnabled: (languageLabel) => `${languageLabel} ಭಾಷೆಯಲ್ಲಿ ಉತ್ತರಗಳು ಸಕ್ರಿಯವಾಗಿವೆ`,
    sourcesFound: (count) => `${count} ಮೂಲಗಳು ಸಿಕ್ಕಿವೆ — ನಿಮಗಾಗಿ ಅತ್ಯುತ್ತಮ ಉತ್ತರವನ್ನು AI ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ`,
    loading: "ನಿಮಗಾಗಿ ಜಗತ್ತಿನಾದ್ಯಂತ ಹುಡುಕಲಾಗುತ್ತಿದೆ...",
    welcomeTitle: "ಹಾಯ್! ನೀವು ಏನು ಕಲಿಯಲು ಬಯಸುತ್ತೀರಿ?",
    welcomeDescription: "ನಾನು ಅದನ್ನು ಹುಡುಕಿ, ಸ್ನೇಹಿತನಂತೆ ವಿವರಿಸಿ, ನಿಮಗೆ ಉತ್ತಮ ಸಂಪನ್ಮೂಲಗಳನ್ನು ಕಂಡುಕೊಡುತ್ತೇನೆ.",
    noResultsTitle: "ಹುಮ್, ಇದರ ಬಗ್ಗೆ ಹೆಚ್ಚು ಸಿಗಲಿಲ್ಲ",
    noResultsDescription: "ಮತ್ತೆ ಬೇರೆ ರೀತಿಯಲ್ಲಿ ಹುಡುಕಿ ಅಥವಾ ಇನ್ನಷ್ಟು ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿ!",
    aiLoading: "ಇದನ್ನು ನಿಮ್ಮಗಾಗಿ ನೋಡುತ್ತಿದ್ದೇನೆ...",
    resourcesPicked: "ನಿಮಗಾಗಿ ನಾನು ಆಯ್ದ ಸಂಪನ್ಮೂಲಗಳು",
    videosToWatch: "ನೀವು ನೋಡಬೇಕಾದ ವೀಡಿಯೊಗಳು",
    exploreNext: "ಮುಂದೆ ಅನ್ವೇಷಿಸಬೇಕಾದುದು",
    exploreFurther: "ಇನ್ನಷ್ಟು ಅನ್ವೇಷಿಸಿ",
    quickLinks: {
      web: "ವೆಬ್",
      news: "ಸುದ್ದಿ",
      maps: "ನಕ್ಷೆಗಳು",
      videos: "ವೀಡಿಯೊಗಳು",
    },
    quickFacts: "ತ್ವರಿತ ಮಾಹಿತಿ",
    readMoreOn: (source) => `${source} ನಲ್ಲಿ ಇನ್ನಷ್ಟು ಓದಿ`,
    definition: "ವ್ಯಾಖ್ಯಾನ",
    communityQa: "ಸಮುದಾಯ ಪ್ರಶ್ನೋತ್ತರ",
    votes: (count) => `${count} ಮತಗಳು`,
    answers: (count) => `${count} ಉತ್ತರಗಳು`,
    places: "ಸ್ಥಳಗಳು",
    map: "ನಕ್ಷೆ",
    directions: "ದಿಕ್ಕುಗಳು",
    worldKnowledge: "ವಿಶ್ವ ಜ್ಞಾನ",
    exploreTopic: "ಈ ವಿಷಯವನ್ನು ಇನ್ನಷ್ಟು ಅನ್ವೇಷಿಸಿ.",
    posts: "ಪೋಸ್ಟ್‌ಗಳು",
    untitledPost: "ಶೀರ್ಷಿಕೆ ಇಲ್ಲದ ಪೋಸ್ಟ್",
    by: (name) => `${name} ಅವರಿಂದ`,
    books: "ಪುಸ್ತಕಗಳು",
    people: "ಜನರು",
    open: "ತೆರೆಯಿರಿ",
    toggleLanguage: "ಭಾಷಾ ಮೋಡ್ ಬದಲಿಸಿ",
    chooseLanguage: "ಪ್ರತಿಕ್ರಿಯೆಯ ಭಾಷೆಯನ್ನು ಆರಿಸಿ",
    rememberLanguage: "ಈ ಭಾಷೆಯನ್ನು ಭವಿಷ್ಯದ ಡೀಫಾಲ್ಟ್ ಆಗಿ ಬಳಸಿ",
    forgetLanguage: "ಈ ಡೀಫಾಲ್ಟ್ ಭಾಷೆಯನ್ನು ಭವಿಷ್ಯದಲ್ಲಿ ನಿಲ್ಲಿಸಿ",
  },
  ml: {
    searchPlaceholder: "എന്തും ചോദിക്കൂ — ഞാൻ നിങ്ങളുടെ വേണ്ടി അന്വേഷിക്കും...",
    researchAssistant: "റിസർച്ച് അസിസ്റ്റന്റ്",
    researching: (query) => `"${query}"യെ കുറിച്ച് അന്വേഷിക്കുന്നു`,
    assistantHome: "നിങ്ങളുടെ വ്യക്തിഗത റിസർച്ച് അസിസ്റ്റന്റ്",
    responsesEnabled: (languageLabel) => `${languageLabel} ഭാഷയിൽ മറുപടികൾ സജീവമാണ്`,
    sourcesFound: (count) => `${count} സ്രോതസ്സുകൾ കണ്ടെത്തി — നിങ്ങളുടെ മികച്ച മറുപടി AI തയ്യാറാക്കുന്നു`,
    loading: "നിങ്ങൾക്കായി ലോകമെമ്പാടും അന്വേഷിക്കുന്നു...",
    welcomeTitle: "ഹായ്! എന്താണ് നിങ്ങൾ പഠിക്കാൻ ആഗ്രഹിക്കുന്നത്?",
    welcomeDescription: "ഞാൻ അത് അന്വേഷിച്ച്, സുഹൃത്തെ പോലെ വിശദീകരിച്ച്, മികച്ച സ്രോതസ്സുകൾ കണ്ടെത്തിത്തരാം.",
    noResultsTitle: "ഹും, ഇതിനെക്കുറിച്ച് കൂടുതലൊന്നും കിട്ടിയില്ല",
    noResultsDescription: "മറ്റൊരു രീതിയിൽ തിരയൂ അല്ലെങ്കിൽ കൂടുതൽ വ്യക്തമായി ചോദിക്കൂ!",
    aiLoading: "ഞാൻ ഇത് നിങ്ങൾക്കായി പരിശോധിക്കുകയാണ്...",
    resourcesPicked: "നിങ്ങൾക്കായി ഞാൻ തെരഞ്ഞെടുത്ത സ്രോതസ്സുകൾ",
    videosToWatch: "നിങ്ങൾ കാണേണ്ട വീഡിയോകൾ",
    exploreNext: "അടുത്തതായി അന്വേഷിക്കുക",
    exploreFurther: "കൂടുതൽ അന്വേഷിക്കുക",
    quickLinks: {
      web: "വെബ്",
      news: "വാർത്തകൾ",
      maps: "മാപ്സ്",
      videos: "വീഡിയോകൾ",
    },
    quickFacts: "വേഗത്തിലുള്ള വിവരങ്ങൾ",
    readMoreOn: (source) => `${source}ൽ കൂടുതൽ വായിക്കുക`,
    definition: "നിർവചനം",
    communityQa: "കമ്മ്യൂണിറ്റി ചോദ്യോത്തരങ്ങൾ",
    votes: (count) => `${count} വോട്ടുകൾ`,
    answers: (count) => `${count} ഉത്തരങ്ങൾ`,
    places: "സ്ഥലങ്ങൾ",
    map: "മാപ്പ്",
    directions: "ദിശകൾ",
    worldKnowledge: "ലോക വിജ്ഞാനം",
    exploreTopic: "ഈ വിഷയം കൂടുതൽ അന്വേഷിക്കുക.",
    posts: "പോസ്റ്റുകൾ",
    untitledPost: "ശീർഷകമില്ലാത്ത പോസ്റ്റ്",
    by: (name) => `${name} എഴുതിയത്`,
    books: "പുസ്തകങ്ങൾ",
    people: "ആളുകൾ",
    open: "തുറക്കുക",
    toggleLanguage: "ഭാഷാ മോഡ് മാറ്റുക",
    chooseLanguage: "മറുപടി ഭാഷ തിരഞ്ഞെടുക്കുക",
    rememberLanguage: "ഈ ഭാഷയെ ഭാവിയിലെ ഡീഫോൾട്ടായി ഉപയോഗിക്കുക",
    forgetLanguage: "ഈ ഡീഫോൾട്ട് ഭാഷ ഭാവിക്കായി നിർത്തുക",
  },
  es: {
    searchPlaceholder: "Pregunta lo que quieras — lo investigaré por ti...",
    researchAssistant: "Asistente de investigación",
    researching: (query) => `Investigando "${query}"`,
    assistantHome: "Tu asistente personal de investigación",
    responsesEnabled: (languageLabel) => `Respuestas activadas en ${languageLabel}`,
    sourcesFound: (count) => `${count} fuentes encontradas — la IA está preparando la mejor respuesta para ti`,
    loading: "Investigando por todo el mundo para ti...",
    welcomeTitle: "¡Hola! ¿Qué te gustaría aprender?",
    welcomeDescription: "Lo investigaré, te lo explicaré como un amigo y encontraré los mejores recursos para ti.",
    noResultsTitle: "No encontré mucho sobre eso",
    noResultsDescription: "Prueba con otra redacción o busca algo más específico.",
    aiLoading: "Déjame revisar esto por ti...",
    resourcesPicked: "Recursos que elegí para ti",
    videosToWatch: "Videos que deberías ver",
    exploreNext: "Qué explorar después",
    exploreFurther: "Explorar más",
    quickLinks: {
      web: "Web",
      news: "Noticias",
      maps: "Mapas",
      videos: "Videos",
    },
    quickFacts: "Datos rápidos",
    readMoreOn: (source) => `Leer más en ${source}`,
    definition: "Definición",
    communityQa: "Preguntas y respuestas",
    votes: (count) => `${count} votos`,
    answers: (count) => `${count} respuestas`,
    places: "Lugares",
    map: "Mapa",
    directions: "Indicaciones",
    worldKnowledge: "Conocimiento mundial",
    exploreTopic: "Explora este tema.",
    posts: "Publicaciones",
    untitledPost: "Publicación sin título",
    by: (name) => `Por ${name}`,
    books: "Libros",
    people: "Personas",
    open: "Abrir",
    toggleLanguage: "Cambiar modo de idioma",
    chooseLanguage: "Elegir idioma de respuesta",
    rememberLanguage: "Usar este idioma como predeterminado en el futuro",
    forgetLanguage: "Dejar de usar este idioma como predeterminado",
  },
  fr: {
    searchPlaceholder: "Posez n'importe quelle question — je vais faire la recherche pour vous...",
    researchAssistant: "Assistant de recherche",
    researching: (query) => `Recherche sur "${query}"`,
    assistantHome: "Votre assistant de recherche personnel",
    responsesEnabled: (languageLabel) => `Réponses activées en ${languageLabel}`,
    sourcesFound: (count) => `${count} sources trouvées — l'IA prépare la meilleure réponse pour vous`,
    loading: "Recherche dans le monde entier pour vous...",
    welcomeTitle: "Bonjour ! Que voulez-vous apprendre ?",
    welcomeDescription: "Je vais faire la recherche, vous l'expliquer comme un ami et trouver les meilleures ressources pour vous.",
    noResultsTitle: "Je n'ai pas trouvé grand-chose là-dessus",
    noResultsDescription: "Essayez une autre formulation ou une recherche plus précise.",
    aiLoading: "Laissez-moi regarder cela pour vous...",
    resourcesPicked: "Ressources que j'ai choisies pour vous",
    videosToWatch: "Vidéos à regarder",
    exploreNext: "À explorer ensuite",
    exploreFurther: "Explorer davantage",
    quickLinks: {
      web: "Web",
      news: "Actualités",
      maps: "Cartes",
      videos: "Vidéos",
    },
    quickFacts: "Infos rapides",
    readMoreOn: (source) => `Lire plus sur ${source}`,
    definition: "Définition",
    communityQa: "Questions-réponses",
    votes: (count) => `${count} votes`,
    answers: (count) => `${count} réponses`,
    places: "Lieux",
    map: "Carte",
    directions: "Itinéraire",
    worldKnowledge: "Connaissance du monde",
    exploreTopic: "Explorez ce sujet.",
    posts: "Publications",
    untitledPost: "Publication sans titre",
    by: (name) => `Par ${name}`,
    books: "Livres",
    people: "Personnes",
    open: "Ouvrir",
    toggleLanguage: "Activer le mode langue",
    chooseLanguage: "Choisir la langue de réponse",
    rememberLanguage: "Utiliser cette langue par défaut à l'avenir",
    forgetLanguage: "Ne plus utiliser cette langue par défaut",
  },
};

const RESOURCE_TYPE_LABELS: Record<LanguageOption["code"], Record<string, string>> = {
  en: { article: "article", book: "book", reference: "reference", qa: "Q&A" },
  hi: { article: "लेख", book: "पुस्तक", reference: "संदर्भ", qa: "प्रश्नोत्तर" },
  te: { article: "వ్యాసం", book: "పుస్తకం", reference: "సూచన", qa: "ప్రశ్నోత్తరాలు" },
  ta: { article: "கட்டுரை", book: "புத்தகம்", reference: "குறிப்பு", qa: "கேள்வி-பதில்" },
  kn: { article: "ಲೇಖನ", book: "ಪುಸ್ತಕ", reference: "ಉಲ್ಲೇಖ", qa: "ಪ್ರಶ್ನೋತ್ತರ" },
  ml: { article: "ലേഖനം", book: "പുസ്തകം", reference: "റഫറൻസ്", qa: "ചോദ്യോത്തരങ്ങൾ" },
  es: { article: "artículo", book: "libro", reference: "referencia", qa: "preguntas" },
  fr: { article: "article", book: "livre", reference: "référence", qa: "Q&R" },
};

const INDIA_LANGUAGE_REGION_RULES: Array<{
  code: LanguageOption["code"];
  patterns: string[];
}> = [
  {
    code: "te",
    patterns: ["telangana", "andhra pradesh", "hyderabad", "secunderabad", "visakhapatnam", "vizag", "vijayawada", "guntur", "tirupati", "warangal"],
  },
  {
    code: "ta",
    patterns: ["tamil nadu", "chennai", "coimbatore", "madurai", "tiruchirappalli", "trichy", "salem", "vellore"],
  },
  {
    code: "kn",
    patterns: ["karnataka", "bengaluru", "bangalore", "mysuru", "mysore", "mangalore", "hubballi", "dharwad"],
  },
  {
    code: "ml",
    patterns: ["kerala", "kochi", "ernakulam", "thiruvananthapuram", "trivandrum", "kozhikode", "calicut", "thrissur"],
  },
  {
    code: "hi",
    patterns: ["delhi", "new delhi", "uttar pradesh", "bihar", "madhya pradesh", "rajasthan", "haryana", "uttarakhand", "jharkhand", "chhattisgarh"],
  },
];

const COUNTRY_LANGUAGE_PRIORITIES: Partial<Record<string, LanguageOption["code"][]>> = {
  in: ["hi", "en"],
  us: ["en", "es"],
  ca: ["en", "fr"],
  fr: ["fr", "en"],
  es: ["es", "en"],
  mx: ["es", "en"],
};

const LANGUAGE_NATIVE_LABELS: Record<LanguageOption["code"], string> = {
  en: "English",
  hi: "हिंदी",
  te: "తెలుగు",
  ta: "தமிழ்",
  kn: "ಕನ್ನಡ",
  ml: "മലയാളം",
  es: "Español",
  fr: "Français",
};

let googlePlacesScriptPromise: Promise<void> | null = null;

async function loadGooglePlacesScript(): Promise<void> {
  if (window.google?.maps?.places) return Promise.resolve();
  if (googlePlacesScriptPromise) return googlePlacesScriptPromise;

  let apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  if (!apiKey) {
    try {
      const response = await fetch("/api/google-maps-key", { cache: "no-store" });
      const data = await response.json();
      apiKey = data.apiKey || "";
    } catch {
      // Fall through to the missing-key error below.
    }
  }

  if (!apiKey) {
    return Promise.reject(new Error("Missing Google Maps API key"));
  }

  googlePlacesScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      googlePlacesScriptPromise = null;
      reject(new Error("Failed to load Google Maps Places"));
    };
    document.head.appendChild(script);
  });

  return googlePlacesScriptPromise;
}

/* ── Procedural Milky Way Canvas ── */

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hash(x: number, y: number, s: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function smooth(x: number, y: number, s: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = hash(ix, iy, s), b = hash(ix + 1, iy, s);
  const c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, s: number, oct = 7): number {
  let v = 0, a = 0.5, f = 1, m = 0;
  for (let i = 0; i < oct; i++) {
    v += a * smooth(x * f, y * f, s + i * 97.3);
    m += a; a *= 0.48; f *= 2.05;
  }
  return v / m;
}

// Domain warping: distort coordinates through noise for organic shapes
function warpedFbm(x: number, y: number, s: number, oct = 7): number {
  const wx = x + 1.6 * fbm(x + 0.0, y + 0.0, s, 5);
  const wy = y + 1.6 * fbm(x + 5.2, y + 1.3, s + 50, 5);
  return fbm(wx, wy, s, oct);
}

function MilkyWayCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);

  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    // Use half resolution for performance, then scale up
    const rw = Math.round(w / 2), rh = Math.round(h / 2);
    canvas.width = rw;
    canvas.height = rh;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rand = seededRandom(77);
    const img = ctx.createImageData(rw, rh);
    const d = img.data;

    for (let py = 0; py < rh; py++) {
      for (let px = 0; px < rw; px++) {
        const nx = px / rw, ny = py / rh;

        // ── Band shape: S-curve diagonal ──
        const curve = 0.48 + 0.18 * Math.sin(nx * Math.PI * 1.6 - 0.4)
                            + 0.06 * Math.sin(nx * Math.PI * 3.2 + 1.0);
        const rawDist = (nx * 0.55 + ny * 0.45) - curve;
        const bandDist = Math.abs(rawDist);

        // Variable width: thicker in center, thinner at edges
        const bw = 0.13 + 0.05 * Math.sin(nx * 4.5 + 0.8) + 0.02 * Math.sin(ny * 7.0);

        // Smooth falloff
        const bandRaw = Math.max(0, 1 - (bandDist / bw));
        const band = bandRaw * bandRaw * (3 - 2 * bandRaw); // smoothstep

        // ── Nebula clouds via domain-warped FBM ──
        const cloud1 = warpedFbm(nx * 6, ny * 6, 1.0, 7);
        const cloud2 = warpedFbm(nx * 10 + 3.1, ny * 10 + 7.4, 2.0, 6);
        const cloud3 = fbm(nx * 18 + 5.5, ny * 18 + 2.8, 3.0, 5);
        const cloud4 = fbm(nx * 30 + 11, ny * 30 + 19, 4.0, 4); // fine detail
        const dustNoise = warpedFbm(nx * 14 + 8, ny * 14 + 4, 5.0, 6);

        // Overall cloud density shaped by the band
        const density = band * (0.2 + 0.8 * cloud1) * (0.4 + 0.6 * cloud2) * (0.7 + 0.3 * cloud3);

        // ── Dark dust lanes ──
        const dustRaw = dustNoise - 0.42;
        const darkLane = band > 0.2
          ? Math.max(0, dustRaw * 3.5) * band * (0.5 + 0.5 * Math.max(0, Math.sin(rawDist * 60)))
          : 0;
        // Secondary fine dust
        const fineDust = band > 0.3 ? Math.max(0, (cloud4 - 0.48) * 4) * band * 0.3 : 0;
        const totalDark = Math.min(1, darkLane + fineDust);

        // ── Distance from core for color gradients ──
        const coreProx = Math.max(0, 1 - bandDist / (bw * 0.4)); // 0 at edge, 1 at center
        const coreSm = coreProx * coreProx;
        const edgeFade = Math.max(0, bandDist / bw - 0.5) * 2;

        // ── Color layers ──
        // 1. Bright white/warm core
        const coreR = coreSm * density * 220;
        const coreG = coreSm * density * 200;
        const coreB = coreSm * density * 180;

        // 2. Purple/violet mid-band
        const midR = band * density * 90 * (0.6 + 0.4 * cloud2);
        const midG = band * density * 60 * (0.5 + 0.5 * cloud1);
        const midB = band * density * 140 * (0.7 + 0.3 * cloud2);

        // 3. Blue outer haze
        const outerR = edgeFade * density * 30;
        const outerG = edgeFade * density * 40;
        const outerB = edgeFade * density * 80;

        // 4. Warm amber/brown regions (emission nebulae)
        const warmFactor = Math.max(0, cloud2 - 0.45) * 3 * density * band;
        const warmR = warmFactor * 160;
        const warmG = warmFactor * 90;
        const warmB = warmFactor * 20;

        // 5. Pink/magenta HII regions
        const pinkFactor = Math.max(0, cloud3 - 0.55) * 4 * density * band * 0.4;
        const pinkR = pinkFactor * 180;
        const pinkG = pinkFactor * 50;
        const pinkB = pinkFactor * 100;

        // 6. Faint blue scattered light everywhere
        const scatterR = 2;
        const scatterG = 2;
        const scatterB = 5;

        // Combine all layers
        let r = coreR + midR + outerR + warmR + pinkR + scatterR;
        let g = coreG + midG + outerG + warmG + pinkG + scatterG;
        let b = coreB + midB + outerB + warmB + pinkB + scatterB;

        // Apply dark dust
        const darkMul = 1 - totalDark * 0.85;
        r *= darkMul;
        g *= darkMul;
        b *= darkMul;

        // Slight vignette
        const vx = (nx - 0.5) * 2, vy = (ny - 0.5) * 2;
        const vignette = 1 - 0.3 * (vx * vx + vy * vy);
        r *= vignette; g *= vignette; b *= vignette;

        const alpha = Math.min(255, density * 255 + 3);

        const idx = (py * rw + px) * 4;
        d[idx]     = Math.min(255, Math.max(0, r | 0));
        d[idx + 1] = Math.min(255, Math.max(0, g | 0));
        d[idx + 2] = Math.min(255, Math.max(0, b | 0));
        d[idx + 3] = Math.min(255, Math.max(0, alpha | 0));
      }
    }
    ctx.putImageData(img, 0, 0);

    // ── Stars ──
    // Use full-resolution overlay for sharp stars
    const starCanvas = document.createElement("canvas");
    starCanvas.width = w; starCanvas.height = h;
    const sc = starCanvas.getContext("2d");
    if (!sc) return;

    const drawStar = (x: number, y: number, radius: number, r: number, g: number, b: number, bright: number) => {
      // Core
      sc.beginPath();
      sc.arc(x, y, radius, 0, Math.PI * 2);
      sc.fillStyle = `rgba(${r},${g},${b},${bright})`;
      sc.fill();

      // Inner glow
      if (radius > 0.8) {
        const g1 = sc.createRadialGradient(x, y, 0, x, y, radius * 3);
        g1.addColorStop(0, `rgba(${r},${g},${b},${bright * 0.35})`);
        g1.addColorStop(0.5, `rgba(${r},${g},${b},${bright * 0.08})`);
        g1.addColorStop(1, `rgba(${r},${g},${b},0)`);
        sc.beginPath();
        sc.arc(x, y, radius * 3, 0, Math.PI * 2);
        sc.fillStyle = g1;
        sc.fill();
      }

      // Outer halo for bright stars
      if (radius > 1.5) {
        const g2 = sc.createRadialGradient(x, y, 0, x, y, radius * 8);
        g2.addColorStop(0, `rgba(${r},${g},${b},${bright * 0.12})`);
        g2.addColorStop(0.3, `rgba(${r},${g},${b},${bright * 0.04})`);
        g2.addColorStop(1, `rgba(${r},${g},${b},0)`);
        sc.beginPath();
        sc.arc(x, y, radius * 8, 0, Math.PI * 2);
        sc.fillStyle = g2;
        sc.fill();
      }

      // Diffraction spikes for the brightest stars
      if (radius > 2) {
        sc.save();
        sc.globalAlpha = bright * 0.25;
        sc.strokeStyle = `rgba(${r},${g},${b},1)`;
        sc.lineWidth = 0.5;
        const spikeLen = radius * 12;
        for (let angle = 0; angle < 4; angle++) {
          const a = (angle * Math.PI) / 4 + 0.4;
          sc.beginPath();
          sc.moveTo(x - Math.cos(a) * spikeLen, y - Math.sin(a) * spikeLen);
          sc.lineTo(x + Math.cos(a) * spikeLen, y + Math.sin(a) * spikeLen);
          sc.stroke();
        }
        sc.restore();
      }
    };

    // Many faint background stars
    for (let i = 0; i < 1500; i++) {
      const sx = rand() * w, sy = rand() * h;
      const snx = sx / w, sny = sy / h;
      const sCurve = 0.48 + 0.18 * Math.sin(snx * Math.PI * 1.6 - 0.4) + 0.06 * Math.sin(snx * Math.PI * 3.2 + 1.0);
      const sDist = Math.abs((snx * 0.55 + sny * 0.45) - sCurve);
      const near = sDist < 0.18;

      // Concentrate stars along band
      if (!near && rand() > 0.3) continue;

      const bright = near ? 0.3 + rand() * 0.7 : 0.15 + rand() * 0.35;
      const sz = i < 10 ? 2.0 + rand() * 1.5
               : i < 40 ? 1.0 + rand() * 1.2
               : near   ? 0.3 + rand() * 0.9
               :           0.2 + rand() * 0.5;

      // Star temperatures → colors
      const t = rand();
      let sr: number, sg: number, sb: number;
      if (t < 0.05)      { sr = 255; sg = 180; sb = 120; } // orange giant
      else if (t < 0.10) { sr = 255; sg = 210; sb = 170; } // warm yellow
      else if (t < 0.20) { sr = 200; sg = 210; sb = 255; } // hot blue
      else if (t < 0.30) { sr = 170; sg = 180; sb = 255; } // blue-white
      else if (t < 0.38) { sr = 210; sg = 190; sb = 255; } // purple-white
      else                { sr = 255; sg = 252; sb = 248; } // white (most common)

      drawStar(sx, sy, sz, sr, sg, sb, bright);
    }

    // Draw star overlay onto main canvas at full res
    canvas.width = w; canvas.height = h;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    const ctx2 = canvas.getContext("2d");
    if (!ctx2) return;

    // Redraw nebula scaled up (smooth)
    ctx2.imageSmoothingEnabled = true;
    ctx2.imageSmoothingQuality = "high";
    // Create temp canvas with nebula data
    const nebTmp = document.createElement("canvas");
    nebTmp.width = rw; nebTmp.height = rh;
    const nebCtx = nebTmp.getContext("2d");
    if (nebCtx) {
      nebCtx.putImageData(img, 0, 0);
      ctx2.drawImage(nebTmp, 0, 0, rw, rh, 0, 0, w, h);
    }

    // Overlay stars
    ctx2.drawImage(starCanvas, 0, 0);

  }, [ready]);

  if (!ready) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ width: "100%", height: "100%" }}
    />
  );
}

/* ── Helpers ── */

function getUserHaystack(user: User) {
  return [user.display_name, user.email, user.headline, user.location, user.skills, user.bio]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/* ── Component ── */

const COUNTRY_ALIASES = [
  {
    code: "us",
    name: "United States",
    aliases: ["united states", "united states of america", "usa", "u s a", "us", "u s"],
  },
  {
    code: "ca",
    name: "Canada",
    aliases: ["canada", "ca"],
  },
  {
    code: "gb",
    name: "United Kingdom",
    aliases: ["united kingdom", "uk", "u k", "great britain", "england"],
  },
  {
    code: "au",
    name: "Australia",
    aliases: ["australia", "au"],
  },
  {
    code: "de",
    name: "Germany",
    aliases: ["germany", "de"],
  },
  {
    code: "in",
    name: "India",
    aliases: ["india", "in"],
  },
] as const;

const TIMEZONE_COUNTRY_HINTS = [
  { code: "in", patterns: ["asia/kolkata", "asia/calcutta"] },
  { code: "gb", patterns: ["europe/london"] },
  { code: "fr", patterns: ["europe/paris"] },
  { code: "au", patterns: ["australia/"] },
  { code: "ca", patterns: ["america/toronto", "america/vancouver", "america/halifax", "america/edmonton", "america/winnipeg", "america/st_johns"] },
] as const;

const US_STATES = [
  { code: "AL", name: "Alabama" },
  { code: "AK", name: "Alaska" },
  { code: "AZ", name: "Arizona" },
  { code: "AR", name: "Arkansas" },
  { code: "CA", name: "California" },
  { code: "CO", name: "Colorado" },
  { code: "CT", name: "Connecticut" },
  { code: "DE", name: "Delaware" },
  { code: "FL", name: "Florida" },
  { code: "GA", name: "Georgia" },
  { code: "HI", name: "Hawaii" },
  { code: "ID", name: "Idaho" },
  { code: "IL", name: "Illinois" },
  { code: "IN", name: "Indiana" },
  { code: "IA", name: "Iowa" },
  { code: "KS", name: "Kansas" },
  { code: "KY", name: "Kentucky" },
  { code: "LA", name: "Louisiana" },
  { code: "ME", name: "Maine" },
  { code: "MD", name: "Maryland" },
  { code: "MA", name: "Massachusetts" },
  { code: "MI", name: "Michigan" },
  { code: "MN", name: "Minnesota" },
  { code: "MS", name: "Mississippi" },
  { code: "MO", name: "Missouri" },
  { code: "MT", name: "Montana" },
  { code: "NE", name: "Nebraska" },
  { code: "NV", name: "Nevada" },
  { code: "NH", name: "New Hampshire" },
  { code: "NJ", name: "New Jersey" },
  { code: "NM", name: "New Mexico" },
  { code: "NY", name: "New York" },
  { code: "NC", name: "North Carolina" },
  { code: "ND", name: "North Dakota" },
  { code: "OH", name: "Ohio" },
  { code: "OK", name: "Oklahoma" },
  { code: "OR", name: "Oregon" },
  { code: "PA", name: "Pennsylvania" },
  { code: "RI", name: "Rhode Island" },
  { code: "SC", name: "South Carolina" },
  { code: "SD", name: "South Dakota" },
  { code: "TN", name: "Tennessee" },
  { code: "TX", name: "Texas" },
  { code: "UT", name: "Utah" },
  { code: "VT", name: "Vermont" },
  { code: "VA", name: "Virginia" },
  { code: "WA", name: "Washington" },
  { code: "WV", name: "West Virginia" },
  { code: "WI", name: "Wisconsin" },
  { code: "WY", name: "Wyoming" },
  { code: "DC", name: "District of Columbia" },
] as const;

function normalizeLocationValue(value: string | null | undefined) {
  return (value || "").toLowerCase().replace(/\./g, " ").replace(/\s+/g, " ").trim();
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsAlias(text: string, alias: string) {
  if (!text || !alias) return false;
  return new RegExp(`(^|[\\s,/-])${escapeRegExp(alias)}($|[\\s,/-])`, "i").test(text);
}

function inferCountryFromLocation(text: string) {
  return COUNTRY_ALIASES.find((country) =>
    country.aliases.some((alias) => containsAlias(text, alias)),
  );
}

function inferUsStateFromLocation(text: string) {
  return US_STATES.find((state) =>
    containsAlias(text, state.code.toLowerCase()) || containsAlias(text, state.name.toLowerCase()),
  )?.name;
}

function inferSearchLocationContext(user: User): SearchLocationContext | null {
  const rawLocation = user.location?.trim() || "";
  const normalizedLocation = normalizeLocationValue(rawLocation);
  const normalizedTimezone = (user.timezone || "").toLowerCase();

  if (!normalizedLocation && !normalizedTimezone) return null;

  let country = normalizedLocation ? inferCountryFromLocation(normalizedLocation) : undefined;
  const usState = normalizedLocation ? inferUsStateFromLocation(normalizedLocation) : undefined;

  if (!country && usState && normalizedTimezone.startsWith("america/")) {
    country = COUNTRY_ALIASES.find((entry) => entry.code === "us");
  }

  if (!country && normalizedTimezone) {
    const timezoneCountry = TIMEZONE_COUNTRY_HINTS.find((entry) =>
      entry.patterns.some((pattern) => normalizedTimezone.startsWith(pattern)),
    );
    if (timezoneCountry) {
      country = COUNTRY_ALIASES.find((entry) => entry.code === timezoneCountry.code);
    }
  }

  const parts = rawLocation.split(",").map((part) => part.trim()).filter(Boolean);
  const primaryPart = parts[0];
  const normalizedPrimaryPart = normalizeLocationValue(primaryPart);

  const city = primaryPart
    && normalizedPrimaryPart
    && (!usState || !containsAlias(normalizedPrimaryPart, usState.toLowerCase()))
    && (!country || !country.aliases.some((alias) => containsAlias(normalizedPrimaryPart, alias)))
      ? primaryPart
      : undefined;

  if (!country && !usState && !city) return null;

  const label = [city, usState, country?.name].filter(Boolean).join(", ");

  return {
    source: "profile",
    countryCode: country?.code,
    countryName: country?.name,
    region: usState,
    city,
    label: label || undefined,
  };
}

function inferBrowserLocationContext(): SearchLocationContext | null {
  if (typeof navigator === "undefined") return null;

  const localeValues = [navigator.language, ...(navigator.languages || [])].filter(Boolean);
  const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone?.toLowerCase() || "";
  const localeCountryCode = localeValues
    .map((value) => value.split(/[-_]/)[1]?.toLowerCase())
    .find((value) => value && COUNTRY_ALIASES.some((entry) => entry.code === value));

  const localeCountry = localeCountryCode
    ? COUNTRY_ALIASES.find((entry) => entry.code === localeCountryCode)
    : undefined;

  const timezoneCountry = !localeCountry
    ? TIMEZONE_COUNTRY_HINTS.find((entry) =>
        entry.patterns.some((pattern) => browserTimeZone.startsWith(pattern)),
      )
    : undefined;

  const resolvedCountry = localeCountry
    || (timezoneCountry
      ? COUNTRY_ALIASES.find((entry) => entry.code === timezoneCountry.code)
      : undefined);

  if (!resolvedCountry) return null;

  return {
    source: "browser",
    countryCode: resolvedCountry.code,
    countryName: resolvedCountry.name,
    label: resolvedCountry.name,
  };
}

function mergeLocationContexts(
  primary: SearchLocationContext | null,
  fallback: SearchLocationContext | null,
): SearchLocationContext | null {
  if (!primary) return fallback;
  if (!fallback) return primary;

  return {
    source: primary.source,
    countryCode: primary.countryCode || fallback.countryCode,
    countryName: primary.countryName || fallback.countryName,
    region: primary.region || fallback.region,
    city: primary.city || fallback.city,
    latitude: primary.latitude ?? fallback.latitude,
    longitude: primary.longitude ?? fallback.longitude,
    label: primary.label || fallback.label,
  };
}

function normalizePlaceSearchQuery(query: string) {
  return query
    .toLowerCase()
    .replace(/[?!.,;:]+/g, " ")
    .replace(/\bresturants\b/g, "restaurants")
    .replace(/\bresturant\b/g, "restaurant")
    .replace(/\brestraunt\b/g, "restaurant")
    .replace(/\s+/g, " ")
    .trim();
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function getDistanceKm(
  latitudeA: number,
  longitudeA: number,
  latitudeB: number,
  longitudeB: number,
) {
  const earthRadiusKm = 6371;
  const deltaLatitude = toRadians(latitudeB - latitudeA);
  const deltaLongitude = toRadians(longitudeB - longitudeA);
  const a =
    Math.sin(deltaLatitude / 2) ** 2
    + Math.cos(toRadians(latitudeA))
      * Math.cos(toRadians(latitudeB))
      * Math.sin(deltaLongitude / 2) ** 2;

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getMapSearchRadiusMeters(location: SearchLocationContext) {
  if (typeof location.latitude === "number" && typeof location.longitude === "number") return 30000;
  if (location.city) return 50000;
  if (location.region) return 180000;
  if (location.countryCode) return 300000;
  return 50000;
}

async function resolvePlaceSearchCenter(location: SearchLocationContext) {
  if (typeof location.latitude === "number" && typeof location.longitude === "number") {
    return { lat: location.latitude, lng: location.longitude };
  }

  const label = [location.city, location.region, location.countryName].filter(Boolean).join(", ") || location.label;
  if (!label || !window.google?.maps) return null;

  return new Promise<{ lat: number; lng: number } | null>((resolve) => {
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: label }, (results, status) => {
      if (status !== "OK" || !results?.length || !results[0].geometry?.location) {
        resolve(null);
        return;
      }

      const coords = results[0].geometry.location;
      resolve({ lat: coords.lat(), lng: coords.lng() });
    });
  });
}

function dedupeMapResults(items: WorldMapResult[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = `${item.title.toLowerCase()}:${item.latitude.toFixed(4)}:${item.longitude.toFixed(4)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function searchGooglePlaceResults(
  query: string,
  location: SearchLocationContext,
): Promise<WorldMapResult[]> {
  await loadGooglePlacesScript();
  if (!window.google?.maps?.places) return [];

  const center = await resolvePlaceSearchCenter(location);
  if (!center) return [];

  const normalizedQuery = normalizePlaceSearchQuery(query);
  const request: google.maps.places.TextSearchRequest = {
    query: normalizedQuery || query,
    location: new google.maps.LatLng(center.lat, center.lng),
    radius: getMapSearchRadiusMeters(location),
  };

  return new Promise<WorldMapResult[]>((resolve) => {
    const service = new google.maps.places.PlacesService(document.createElement("div"));
    service.textSearch(request, (results, status) => {
      if (status !== google.maps.places.PlacesServiceStatus.OK || !results?.length) {
        resolve([]);
        return;
      }

      const mapped = results
        .map((place): WorldMapResult | null => {
          const coords = place.geometry?.location;
          if (!coords || !place.name) return null;

          const latitude = coords.lat();
          const longitude = coords.lng();
          const googlePlaceUrl = place.place_id
            ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}&query_place_id=${encodeURIComponent(place.place_id)}`
            : `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

          return {
            title: place.name,
            subtitle: place.formatted_address || place.vicinity || "",
            latitude,
            longitude,
            source: "Google Maps",
            openStreetMapUrl: googlePlaceUrl,
            googleMapsUrl: `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`,
          };
        })
        .filter((item): item is WorldMapResult => item !== null);

      resolve(dedupeMapResults(mapped).slice(0, 4));
    });
  });
}

function filterFallbackMapResults(
  items: WorldMapResult[],
  location: SearchLocationContext | null,
): WorldMapResult[] {
  if (!location || items.length === 0) return items;

  if (typeof location.latitude === "number" && typeof location.longitude === "number") {
    return items.filter((item) =>
      getDistanceKm(location.latitude!, location.longitude!, item.latitude, item.longitude) <= 300,
    );
  }

  const allowedCountryTerms = [
    location.countryName?.toLowerCase(),
    location.countryCode === "us" ? "united states" : null,
    location.countryCode === "us" ? "usa" : null,
  ].filter(Boolean);

  if (allowedCountryTerms.length === 0) return items;

  return items.filter((item) => {
    const subtitle = item.subtitle.toLowerCase();
    return allowedCountryTerms.some((term) => subtitle.includes(term!));
  });
}

function isSupportedLanguage(code: string): code is LanguageOption["code"] {
  return LANGUAGE_OPTIONS.some((option) => option.code === code);
}

function getLanguageOption(code: string) {
  return LANGUAGE_OPTIONS.find((option) => option.code === code) || LANGUAGE_OPTIONS[0];
}

function getSpeechConfig(code: LanguageOption["code"]) {
  return LANGUAGE_SPEECH_CONFIG[code] || LANGUAGE_SPEECH_CONFIG.en;
}

function getUiText(code: LanguageOption["code"]) {
  return UI_TEXT[code] || UI_TEXT.en;
}

function getResourceTypeLabel(type: string, languageCode: LanguageOption["code"]) {
  const normalizedType = type.trim().toLowerCase();
  return RESOURCE_TYPE_LABELS[languageCode]?.[normalizedType]
    || RESOURCE_TYPE_LABELS.en[normalizedType]
    || type;
}

function formatSectorLabel(value: string) {
  return value
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getDisplayLanguageLabel(code: LanguageOption["code"]) {
  const option = getLanguageOption(code);
  return code === "en" ? option.label : LANGUAGE_NATIVE_LABELS[code] || option.nativeLabel;
}

function getLanguageShortLabel(code: LanguageOption["code"]) {
  return code.toUpperCase();
}

function getLanguageOptionLabel(option: LanguageOption) {
  if (option.code === "en") return option.label;
  return `${option.nativeLabel} · ${option.label}`;
}

function formatLanguageOptionLabel(option: LanguageOption) {
  if (option.code === "en") return option.label;
  return `${LANGUAGE_NATIVE_LABELS[option.code] || option.nativeLabel} - ${option.label}`;
}

function getLanguageFullLabel(code: LanguageOption["code"]) {
  const option = getLanguageOption(code);
  if (code === "en") return option.label;
  return `${LANGUAGE_NATIVE_LABELS[code] || option.nativeLabel} (${option.label})`;
}

function getLanguageSpotlightLabel(code: LanguageOption["code"]) {
  const option = getLanguageOption(code);
  return LANGUAGE_NATIVE_LABELS[code] || option.nativeLabel || option.label;
}

function getLanguageModeEnabledPrompt(languageCode: LanguageOption["code"]) {
  return getLanguageActivationVoiceMessage(languageCode);
  /*
  switch (languageCode) {
    case "hi":
      return "हिंदी भाषा मोड चालू है। आपका पेज और आवाज़ अब हिंदी में हैं।";
    case "te":
      return "తెలుగు భాషా మోడ్ ఆన్ అయింది. ఇప్పుడు పేజీ మరియు వాయిస్ రెండూ తెలుగులో ఉంటాయి.";
    case "ta":
      return "தமிழ் மொழி நிலை இயக்கப்பட்டது. இப்போது பக்கமும் குரலும் தமிழில் இருக்கும்.";
    case "kn":
      return "ಕನ್ನಡ ಭಾಷಾ ಮೋಡ್ ಆನ್ ಆಗಿದೆ. ಈಗ ಪುಟವೂ ಧ್ವನಿಯೂ ಕನ್ನಡದಲ್ಲಿ ಇರುತ್ತವೆ.";
    case "ml":
      return "മലയാളം ഭാഷാ മോഡ് ഓണാണ്. ഇനി പേജും ശബ്ദവും മലയാളത്തിലായിരിക്കും.";
    case "es":
      return "El modo de espanol esta activado. Ahora la pagina y la voz estaran en espanol.";
    case "fr":
      return "Le mode francais est active. La page et la voix seront maintenant en francais.";
    default:
      return "English language mode is on. The page and voice are now in English.";
  }
  */
}

function getLanguageActivationVoiceMessage(languageCode: LanguageOption["code"]) {
  return getLanguageSpotlightLabel(languageCode);
}

function getVoiceListeningPrompt(languageCode: LanguageOption["code"]) {
  switch (languageCode) {
    case "hi":
      return "मैं हिंदी में सुन रहा हूँ। कृपया बोलते रहिए।";
    case "te":
      return "నేను తెలుగులో వింటున్నాను. దయచేసి మాట్లాడటం కొనసాగించండి.";
    case "ta":
      return "நான் தமிழில் கேட்கிறேன். தயவுசெய்து தொடர்ந்து பேசுங்கள்.";
    case "kn":
      return "ನಾನು ಕನ್ನಡದಲ್ಲಿ ಕೇಳುತ್ತಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ಮಾತನಾಡುತ್ತಿರಿ.";
    case "ml":
      return "ഞാൻ മലയാളത്തിൽ കേൾക്കുന്നു. ദയവായി തുടർന്നു സംസാരിക്കൂ.";
    case "es":
      return "Estoy escuchando en espanol. Puedes seguir hablando.";
    case "fr":
      return "J'ecoute en francais. Vous pouvez continuer a parler.";
    default:
      return "Listening in English. Please continue speaking.";
  }
}

function getVoiceCompletionPrompt(languageCode: LanguageOption["code"]) {
  switch (languageCode) {
    case "hi":
      return "क्या आपकी बात पूरी हो गई है? खोजने के लिए 'सर्च' कहें, या बोलना जारी रखें।";
    case "te":
      return "మీరు పూర్తిచేశారా? వెతకడానికి 'సెర్చ్' అనండి, లేకపోతే మాట్లాడటం కొనసాగించండి.";
    case "ta":
      return "நீங்கள் முடித்துவிட்டீர்களா? தேட 'சர்ச்' சொல்லுங்கள், இல்லையெனில் தொடர்ந்து பேசுங்கள்.";
    case "kn":
      return "ನೀವು ಮುಗಿಸಿದ್ದೀರಾ? ಹುಡುಕಲು 'ಸರ್ಚ್' ಎಂದು ಹೇಳಿ, ಇಲ್ಲದಿದ್ದರೆ ಮಾತನಾಡುತ್ತಿರಿ.";
    case "ml":
      return "നിങ്ങൾ പൂർത്തിയാക്കിയോ? തിരയാൻ 'സെർച്ച്' എന്നു പറയുക, അല്ലെങ്കിൽ തുടർന്നു സംസാരിക്കൂ.";
    case "es":
      return "Has terminado? Di 'buscar' para buscar, o sigue hablando.";
    case "fr":
      return "Avez-vous termine ? Dites 'chercher' pour lancer la recherche, ou continuez a parler.";
    default:
      return "Are you done? Say search to find results, or keep speaking.";
  }
}

function getVoiceSearchCompleteGreeting(languageCode: LanguageOption["code"]) {
  switch (languageCode) {
    case "hi":
      return "मुझे उम्मीद है कि मैंने आपकी ज़रूरत की जानकारी ढूंढ ली है। अगर और मदद चाहिए, तो बस वॉइस आइकन दबाएं।";
    case "te":
      return "మీకు అవసరమైన సమాచారం నేను కనుగొన్నానని ఆశిస్తున్నాను. మరింత సహాయం కావాలంటే, వాయిస్ ఐకాన్ నొక్కండి.";
    case "ta":
      return "நீங்கள் தேவையான தகவலைக் கண்டுபிடித்துள்ளேன் என்று நம்புகிறேன். மேலும் உதவி தேவையெனில், குரல் ஐகானை அழுத்தவும்.";
    case "kn":
      return "ನಿಮಗೆ ಬೇಕಾದ ಮಾಹಿತಿಯನ್ನು ನಾನು ಕಂಡುಹಿಡಿದಿದ್ದೇನೆ ಎಂದು ಭಾವಿಸುತ್ತೇನೆ. ಹೆಚ್ಚಿನ ಸಹಾಯ ಬೇಕಿದ್ದರೆ, ಧ್ವನಿ ಐಕಾನ್ ಒತ್ತಿ.";
    case "ml":
      return "നിങ്ങൾക്ക് ആവശ്യമായ വിവരങ്ങൾ ഞാൻ കണ്ടെത്തിയെന്ന് പ്രതീക്ഷിക്കുന്നു. കൂടുതൽ സഹായം വേണമെങ്കിൽ, വോയ്സ് ഐക്കൺ അമർത്തുക.";
    case "es":
      return "Espero haber encontrado la informacion que necesitas. Si necesitas mas ayuda, solo presiona el icono de voz.";
    case "fr":
      return "J'espere avoir trouve les informations dont vous avez besoin. Si vous avez besoin d'aide supplementaire, appuyez sur l'icone vocal.";
    default:
      return "I hope I found the details you need. If you need any further assistance, I'll be happy to help. Just press the voice icon.";
  }
}

function normalizeVoiceResponse(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getConciseSpeechSummary(value: string, maxSentences = 2) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (!normalized) return "";

  const sentences = normalized.match(/[^.!?]+[.!?]?/g)?.map((sentence) => sentence.trim()).filter(Boolean) || [];
  if (sentences.length === 0) return normalized;

  return sentences.slice(0, maxSentences).join(" ").trim();
}

function isAffirmativeVoiceResponse(value: string, languageCode: LanguageOption["code"]) {
  const normalized = normalizeVoiceResponse(value);
  if (!normalized) return false;

  const affirmativeWords: Record<LanguageOption["code"], string[]> = {
    en: ["yes", "yeah", "yep", "done", "complete", "completed", "search", "okay", "ok"],
    hi: ["haan", "ha", "yes", "हां", "हाँ", "जी", "ठीक", "पूरा", "मुकम्मल"],
    te: ["avunu", "yes", "అవును", "సరి", "పూర్తి", "పూర్తయ్యింది"],
    ta: ["aam", "amam", "yes", "ஆம்", "ஆமாம்", "சரி", "முடிந்தது"],
    kn: ["haudu", "yes", "ಹೌದು", "ಸರಿ", "ಮುಗಿತು", "ಮುಗಿದಿದೆ"],
    ml: ["athe", "yes", "അതെ", "ശരി", "കഴിഞ്ഞു", "തീർന്നു"],
    es: ["si", "yes", "vale", "listo", "terminado", "buscar"],
    fr: ["oui", "yes", "daccord", "termine", "chercher", "cest bon"],
  };

  return affirmativeWords[languageCode].some((word) => normalized.includes(normalizeVoiceResponse(word)));
}

function isNegativeVoiceResponse(value: string, languageCode: LanguageOption["code"]) {
  const normalized = normalizeVoiceResponse(value);
  if (!normalized) return false;

  const negativeWords: Record<LanguageOption["code"], string[]> = {
    en: ["no", "not yet", "continue", "keep speaking", "wait"],
    hi: ["nahi", "नहीं", "जारी", "रुको", "अभी नहीं"],
    te: ["kadu", "ledu", "కాదు", "లేదు", "కొనసాగించు"],
    ta: ["illai", "இல்லை", "தொடரு", "வேண்டாம்"],
    kn: ["illa", "ಇಲ್ಲ", "ಮುಂದುವರಿಸಿ", "ಬೇಡ"],
    ml: ["illa", "ഇല്ല", "തുടരുക", "വേണ്ട"],
    es: ["no", "continua", "continuar", "todavia no"],
    fr: ["non", "continuer", "pas encore"],
  };

  return negativeWords[languageCode].some((word) => normalized.includes(normalizeVoiceResponse(word)));
}

function getLanguageInputHint(uiLanguageCode: LanguageOption["code"], targetLanguageLabel: string) {
  switch (uiLanguageCode) {
    case "hi":
      return `${targetLanguageLabel} कीवर्ड, आवाज़ और कीबोर्ड से भी खोजें।`;
    case "te":
      return `${targetLanguageLabel} కీలకపదాలు, వాయిస్, కీబోర్డ్‌తో కూడా వెతకండి.`;
    case "ta":
      return `${targetLanguageLabel} முக்கியச் சொற்கள், குரல், விசைப்பலகை மூலம் தேடலாம்.`;
    case "kn":
      return `${targetLanguageLabel} ಕೀವರ್ಡ್, ಧ್ವನಿ ಮತ್ತು ಕೀಬೋರ್ಡ್‌ನಿಂದ ಕೂಡ ಹುಡುಕಿ.`;
    case "ml":
      return `${targetLanguageLabel} കീവേഡ്, ശബ്ദം, കീബോർഡ് ഉപയോഗിച്ചും തിരയാം.`;
    case "es":
      return `Tambien puedes buscar con palabras clave, voz o teclado en ${targetLanguageLabel}.`;
    case "fr":
      return `Vous pouvez aussi rechercher avec des mots-clés, la voix ou le clavier en ${targetLanguageLabel}.`;
    default:
      return `You can also search with ${targetLanguageLabel} keywords, voice, or keyboard input.`;
  }
}

function getVoiceInputLabel(uiLanguageCode: LanguageOption["code"], listening: boolean) {
  if (listening) {
    switch (uiLanguageCode) {
      case "hi":
        return "सुन रहा है...";
      case "te":
        return "వింటోంది...";
      case "ta":
        return "கேட்கிறது...";
      case "kn":
        return "ಕೇಳುತ್ತಿದೆ...";
      case "ml":
        return "കേൾക്കുന്നു...";
      case "es":
        return "Escuchando...";
      case "fr":
        return "Ecoute...";
      default:
        return "Listening...";
    }
  }

  switch (uiLanguageCode) {
    case "hi":
      return "आवाज़";
    case "te":
      return "వాయిస్";
    case "ta":
      return "குரல்";
    case "kn":
      return "ಧ್ವನಿ";
    case "ml":
      return "ശബ്ദം";
    case "es":
      return "Voz";
    case "fr":
      return "Voix";
    default:
      return "Voice";
  }
}

function getKeyboardLabel(uiLanguageCode: LanguageOption["code"]) {
  switch (uiLanguageCode) {
    case "hi":
      return "कीबोर्ड";
    case "te":
      return "కీబోర్డ్";
    case "ta":
      return "விசைப்பலகை";
    case "kn":
      return "ಕೀಬೋರ್ಡ್";
    case "ml":
      return "കീബോർഡ്";
    case "es":
      return "Teclado";
    case "fr":
      return "Clavier";
    default:
      return "Keyboard";
  }
}

function getPageSummaryControlLabel(
  uiLanguageCode: LanguageOption["code"],
  playing: boolean,
) {
  if (playing) {
    switch (uiLanguageCode) {
      case "hi":
        return "सारांश रोकें";
      case "te":
        return "సారాంశాన్ని ఆపండి";
      case "ta":
        return "சுருக்கத்தை நிறுத்து";
      case "kn":
        return "ಸಾರಾಂಶವನ್ನು ನಿಲ್ಲಿಸಿ";
      case "ml":
        return "സംഗ്രഹം നിര്‍ത്തുക";
      case "es":
        return "Detener resumen";
      case "fr":
        return "Arreter le resume";
      default:
        return "Stop summary";
    }
  }

  switch (uiLanguageCode) {
    case "hi":
      return "पेज का सारांश सुनें";
    case "te":
      return "పేజీ సారాంశం వినండి";
    case "ta":
      return "பக்க சுருக்கத்தை கேளுங்கள்";
    case "kn":
      return "ಪುಟದ ಸಾರಾಂಶವನ್ನು ಕೇಳಿ";
    case "ml":
      return "പേജ് സംഗ്രഹം കേള്‍ക്കുക";
    case "es":
      return "Escuchar resumen";
    case "fr":
      return "Ecouter le resume";
    default:
      return "Play page summary";
  }
}

function getKeyboardActionLabel(
  uiLanguageCode: LanguageOption["code"],
  action: "space" | "backspace" | "clear" | "close" | "search",
) {
  switch (uiLanguageCode) {
    case "hi":
      return {
        space: "\u0938\u094d\u092a\u0947\u0938",
        backspace: "\u0939\u091f\u093e\u090f\u0901",
        clear: "\u0938\u093e\u092b \u0915\u0930\u0947\u0902",
        close: "\u092c\u0902\u0926 \u0915\u0930\u0947\u0902",
        search: "\u0916\u094b\u091c\u0947\u0902",
      }[action];
    case "te":
      return {
        space: "\u0c38\u0c4d\u0c2a\u0c47\u0c38\u0c4d",
        backspace: "\u0c24\u0c40\u0c38\u0c3f\u0c35\u0c47\u0c2f\u0c3f",
        clear: "\u0c15\u0c4d\u0c32\u0c3f\u0c2f\u0c30\u0c4d",
        close: "\u0c2e\u0c42\u0c38\u0c3f\u0c35\u0c47\u0c2f\u0c3f",
        search: "\u0c35\u0c46\u0c24\u0c15\u0c02\u0c21\u0c3f",
      }[action];
    case "ta":
      return {
        space: "\u0b87\u0b9f\u0bc8\u0bb5\u0bc6\u0bb3\u0bbf",
        backspace: "\u0ba8\u0bc0\u0b95\u0bcd\u0b95\u0bc1",
        clear: "\u0b85\u0bb4\u0bbf",
        close: "\u0bae\u0bc2\u0b9f\u0bc1",
        search: "\u0ba4\u0bc7\u0b9f\u0bc1",
      }[action];
    case "kn":
      return {
        space: "\u0c96\u0cbe\u0cb2\u0cbf",
        backspace: "\u0cb9\u0cbf\u0c82\u0ca6\u0cc6",
        clear: "\u0ca4\u0cc6\u0cb0\u0cb5\u0cc1\u0c97\u0ccb\u0cb3\u0cbf\u0cb8\u0cbf",
        close: "\u0cae\u0cc1\u0c9a\u0ccd\u0c9a\u0cbf",
        search: "\u0cb9\u0cc1\u0ca1\u0cc1\u0c95\u0cbf",
      }[action];
    case "ml":
      return {
        space: "\u0d38\u0d4d\u0d2a\u0d47\u0d38\u0d4d",
        backspace: "\u0d2a\u0d3f\u0d28\u0d4d\u0d28\u0d4b\u0d1f\u0d4d\u0d1f\u0d4d",
        clear: "\u0d35\u0d43\u0d24\u0d4d\u0d24\u0d3f\u0d2f\u0d3e\u0d15\u0d4d\u0d15\u0d41\u0d15",
        close: "\u0d05\u0d1f\u0d2f\u0d4d\u0d15\u0d4d\u0d15\u0d41\u0d15",
        search: "\u0d24\u0d3f\u0d30\u0d2f\u0d41\u0d15",
      }[action];
    case "es":
      return {
        space: "Espacio",
        backspace: "Borrar",
        clear: "Limpiar",
        close: "Cerrar",
        search: "Buscar",
      }[action];
    case "fr":
      return {
        space: "Espace",
        backspace: "Effacer",
        clear: "Vider",
        close: "Fermer",
        search: "Chercher",
      }[action];
    default:
      return {
        space: "Space",
        backspace: "Backspace",
        clear: "Clear",
        close: "Close",
        search: "Search",
      }[action];
  }
}

type KeyboardKey = string | { display: string; insert: string };

/** Helper: create a matra key that displays with dotted-circle ◌ but inserts just the combining char */
function matra(char: string): KeyboardKey {
  return { display: `\u25CC${char}`, insert: char };
}

const LANGUAGE_KEYBOARD_LAYOUTS: Partial<Record<LanguageOption["code"], KeyboardKey[][]>> = {
  hi: [
    // Vowels (स्वर)
    ["अ", "आ", "इ", "ई", "उ", "ऊ", "ऋ", "ए", "ऐ", "ओ", "औ"],
    // Matras (मात्राएँ) + special
    [matra("ा"), matra("ि"), matra("ी"), matra("ु"), matra("ू"), matra("ृ"), matra("े"), matra("ै"), matra("ो"), matra("ौ"), matra("्"), "ं", "ः", "ँ"],
    // Consonants row 1 (व्यंजन) — velar, palatal, retroflex
    ["क", "ख", "ग", "घ", "ङ", "च", "छ", "ज", "झ", "ञ", "ट", "ठ", "ड", "ढ", "ण"],
    // Consonants row 2 — dental, labial
    ["त", "थ", "द", "ध", "न", "प", "फ", "ब", "भ", "म"],
    // Semi-vowels, sibilants, aspirate
    ["य", "र", "ल", "व", "श", "ष", "स", "ह", "क्ष", "त्र", "ज्ञ"],
  ],
  te: [
    // అచ్చులు (Vowels)
    ["అ", "ఆ", "ఇ", "ఈ", "ఉ", "ఊ", "ఋ", "ఎ", "ఏ", "ఐ", "ఒ", "ఓ", "ఔ"],
    // గుణింతాలు (Matras) + special
    [matra("ా"), matra("ి"), matra("ీ"), matra("ు"), matra("ూ"), matra("ృ"), matra("ె"), matra("ే"), matra("ై"), matra("ొ"), matra("ో"), matra("ౌ"), matra("్"), "ం", "ః", "ఁ"],
    // హల్లులు (Consonants) row 1 — velar, palatal, retroflex
    ["క", "ఖ", "గ", "ఘ", "ఙ", "చ", "ఛ", "జ", "ఝ", "ఞ", "ట", "ఠ", "డ", "ఢ", "ణ"],
    // Consonants row 2 — dental, labial
    ["త", "థ", "ద", "ధ", "న", "ప", "ఫ", "బ", "భ", "మ"],
    // Semi-vowels, sibilants, aspirate
    ["య", "ర", "ల", "వ", "శ", "ష", "స", "హ", "ళ", "ఱ", "క్ష"],
  ],
  ta: [
    // உயிரெழுத்துகள் (Vowels)
    ["அ", "ஆ", "இ", "ஈ", "உ", "ஊ", "எ", "ஏ", "ஐ", "ஒ", "ஓ", "ஔ"],
    // உயிர் குறியீடுகள் (Matras) + special
    [matra("ா"), matra("ி"), matra("ீ"), matra("ு"), matra("ூ"), matra("ெ"), matra("ே"), matra("ை"), matra("ொ"), matra("ோ"), matra("ௌ"), matra("்"), "ஂ", "ஃ"],
    // மெய்யெழுத்துகள் (Consonants) row 1
    ["க", "ங", "ச", "ஞ", "ட", "ண", "த", "ந", "ப", "ம"],
    // Consonants row 2 — semi-vowels, etc.
    ["ய", "ர", "ல", "வ", "ழ", "ள", "ற", "ன"],
    // Grantha consonants (used in Tamil for Sanskrit loanwords)
    ["ஜ", "ஷ", "ஸ", "ஹ", "க்ஷ", "ஶ"],
  ],
  kn: [
    // ಸ್ವರಗಳು (Vowels)
    ["ಅ", "ಆ", "ಇ", "ಈ", "ಉ", "ಊ", "ಋ", "ಎ", "ಏ", "ಐ", "ಒ", "ಓ", "ಔ"],
    // ಮಾತ್ರೆಗಳು (Matras) + special
    [matra("ಾ"), matra("ಿ"), matra("ೀ"), matra("ು"), matra("ೂ"), matra("ೃ"), matra("ೆ"), matra("ೇ"), matra("ೈ"), matra("ೊ"), matra("ೋ"), matra("ೌ"), matra("್"), "ಂ", "ಃ"],
    // ವ್ಯಂಜನಗಳು (Consonants) row 1 — velar, palatal, retroflex
    ["ಕ", "ಖ", "ಗ", "ಘ", "ಙ", "ಚ", "ಛ", "ಜ", "ಝ", "ಞ", "ಟ", "ಠ", "ಡ", "ಢ", "ಣ"],
    // Consonants row 2 — dental, labial
    ["ತ", "ಥ", "ದ", "ಧ", "ನ", "ಪ", "ಫ", "ಬ", "ಭ", "ಮ"],
    // Semi-vowels, sibilants, aspirate
    ["ಯ", "ರ", "ಲ", "ವ", "ಶ", "ಷ", "ಸ", "ಹ", "ಳ", "ಕ್ಷ"],
  ],
  ml: [
    // സ്വരങ്ങൾ (Vowels)
    ["അ", "ആ", "ഇ", "ഈ", "ഉ", "ഊ", "ഋ", "എ", "ഏ", "ഐ", "ഒ", "ഓ", "ഔ"],
    // മാത്രകൾ (Matras) + special
    [matra("ാ"), matra("ി"), matra("ീ"), matra("ു"), matra("ൂ"), matra("ൃ"), matra("െ"), matra("േ"), matra("ൈ"), matra("ൊ"), matra("ോ"), matra("ൗ"), matra("്"), "ം", "ഃ"],
    // വ്യഞ്ജനങ്ങൾ (Consonants) row 1 — velar, palatal, retroflex
    ["ക", "ഖ", "ഗ", "ഘ", "ങ", "ച", "ഛ", "ജ", "ഝ", "ഞ", "ട", "ഠ", "ഡ", "ഢ", "ണ"],
    // Consonants row 2 — dental, labial
    ["ത", "ഥ", "ദ", "ധ", "ന", "പ", "ഫ", "ബ", "ഭ", "മ"],
    // Semi-vowels, sibilants, aspirate
    ["യ", "ര", "ല", "വ", "ശ", "ഷ", "സ", "ഹ", "ള", "ഴ", "റ"],
  ],
};

function shouldTranslateSnippet(value: string | null | undefined) {
  const normalized = value?.trim() || "";
  if (!normalized) return false;
  if (/^https?:\/\//i.test(normalized)) return false;
  if (normalized.length < 2) return false;
  return true;
}

function collectTranslatableSnippets(
  worldSearch: WorldSearchPayload,
  posts: PostOut[],
  books: Book[],
  users: User[],
) {
  const snippets = new Set<string>();

  const addSnippet = (value: string | null | undefined) => {
    if (shouldTranslateSnippet(value)) {
      snippets.add(value!.trim());
    }
  };

  addSnippet(worldSearch.researchAnswer?.heading);
  addSnippet(worldSearch.researchAnswer?.abstract);
  addSnippet(worldSearch.entityProfile?.name);
  addSnippet(worldSearch.entityProfile?.subtitle);
  addSnippet(worldSearch.entityProfile?.summary);

  for (const fact of worldSearch.entityProfile?.facts || []) {
    addSnippet(fact.label);
    addSnippet(fact.value);
  }

  for (const person of worldSearch.entityProfile?.relatedPeople || []) {
    addSnippet(person.label);
    addSnippet(person.name);
  }

  for (const entry of worldSearch.entityProfile?.timeline || []) {
    addSnippet(entry.label);
    addSnippet(entry.name);
  }

  for (const question of worldSearch.relatedQuestions) {
    addSnippet(question.question);
    addSnippet(question.answer);
  }

  for (const suggestion of worldSearch.suggestedSearches) {
    addSnippet(suggestion);
  }

  for (const result of worldSearch.knowledgeResults) {
    addSnippet(result.title);
    addSnippet(result.description);
  }

  for (const qa of worldSearch.qaResults) {
    addSnippet(qa.title);
  }

  if (worldSearch.dictionary) {
    addSnippet(worldSearch.dictionary.word);
    addSnippet(worldSearch.dictionary.phonetic);
    for (const meaning of worldSearch.dictionary.meanings) {
      addSnippet(meaning.partOfSpeech);
      for (const definition of meaning.definitions) {
        addSnippet(definition);
      }
    }
  }

  for (const post of posts) {
    addSnippet(post.Post.title);
    addSnippet(post.Post.content);
  }

  for (const book of books) {
    addSnippet(book.title);
    addSnippet(book.description);
  }

  for (const person of users) {
    addSnippet(person.headline);
    addSnippet(person.bio);
  }

  return [...snippets];
}

function getSortedLanguageOptions(location: SearchLocationContext | null) {
  const priority: LanguageOption["code"][] = [];

  if (location?.countryCode === "in") {
    priority.push("hi", "en");
  }

  if (location?.countryCode && COUNTRY_LANGUAGE_PRIORITIES[location.countryCode]) {
    priority.push(...COUNTRY_LANGUAGE_PRIORITIES[location.countryCode]!);
  }

  priority.push("en");

  const seen = new Set<string>();
  return [...priority, ...LANGUAGE_OPTIONS.map((option) => option.code)]
    .filter((code): code is LanguageOption["code"] => isSupportedLanguage(code))
    .filter((code) => {
      if (seen.has(code)) return false;
      seen.add(code);
      return true;
    })
    .map((code) => getLanguageOption(code));
}

function getDefaultLanguagePreference(
  fallbackLanguage: LanguageOption["code"],
): StoredLanguagePreference {
  return {
    enabled: fallbackLanguage !== "en",
    language: fallbackLanguage,
    remember: false,
  };
}

function loadStoredLanguagePreference(
  fallbackLanguage: LanguageOption["code"],
): StoredLanguagePreference {
  const defaultPreference = getDefaultLanguagePreference(fallbackLanguage);

  if (typeof window === "undefined") {
    return defaultPreference;
  }

  try {
    const raw = window.localStorage.getItem(SEARCH_LANGUAGE_STORAGE_KEY);
    if (!raw) {
      return defaultPreference;
    }

    const parsed = JSON.parse(raw) as Partial<StoredLanguagePreference>;
    const storedLanguage = parsed.language && isSupportedLanguage(parsed.language)
      ? parsed.language
      : fallbackLanguage;
    const remember = Boolean(parsed.remember);

    if (!remember) {
      return defaultPreference;
    }

    return {
      enabled: storedLanguage !== "en",
      language: storedLanguage,
      remember,
    };
  } catch {
    return defaultPreference;
  }
}

function DashboardSearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const query = searchParams.get("q")?.trim() || "";
  const languageParam = searchParams.get("lang")?.trim().toLowerCase() || "en";
  const activeLanguageCode = isMenuLanguage(languageParam) ? languageParam : "en";

  const [searchInput, setSearchInput] = useState(query);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageOption["code"]>(
    isMenuLanguage(activeLanguageCode) ? activeLanguageCode : "en",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [posts, setPosts] = useState<PostOut[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [worldSearch, setWorldSearch] = useState<WorldSearchPayload>(EMPTY_WORLD);
  const [localMapResults, setLocalMapResults] = useState<WorldMapResult[]>([]);

  const [ai, setAi] = useState<AIResearchPayload>(EMPTY_AI);
  const [aiLoading, setAiLoading] = useState(false);
  const [activeTopicFilter, setActiveTopicFilter] = useState("all");
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [categoryResults, setCategoryResults] = useState<Record<string, { loading: boolean; data: WorldSearchPayload }>>({});
  const [translatedSnippets, setTranslatedSnippets] = useState<Record<string, string>>({});
  const [voiceInputSupported, setVoiceInputSupported] = useState(false);
  const [voiceInputActive, setVoiceInputActive] = useState(false);
  const [pageSummaryPlaying, setPageSummaryPlaying] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [languageZoomSymbol, setLanguageZoomSymbol] = useState({ visible: false, text: "" });
  const [languageModeToast, setLanguageModeToast] = useState({ visible: false, message: "" });
  const [keyboardPromptVisible, setKeyboardPromptVisible] = useState(false);
  const [locationContext, setLocationContext] = useState<SearchLocationContext | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const keyboardMenuRef = useRef<HTMLDivElement>(null);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  const languageMenuButtonRef = useRef<HTMLButtonElement>(null);
  const voiceRecognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const voiceStoppedManuallyRef = useRef(false);
  const voiceSilenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const voiceHasSpokenRef = useRef(false);
  const ttsPlayingRef = useRef(false);
  const voiceSearchInitiatedRef = useRef(false);
  const speechAudioRef = useRef<HTMLAudioElement | null>(null);
  const speechAudioUrlRef = useRef<string | null>(null);
  const speechAbortControllerRef = useRef<AbortController | null>(null);
  const speechRequestIdRef = useRef(0);
  const previousQueryRef = useRef(query);
  const lastTranslationRequestRef = useRef("");
  const languageModeEnabled = selectedLanguage !== "en";
  const activeSearchLanguage = selectedLanguage;
  const pageLanguage = selectedLanguage;
  const uiText = getUiText(pageLanguage);
  const sortedLanguageOptions = getSortedLanguageOptions(locationContext);
  const menuLanguageOptions = sortedLanguageOptions.filter((option) => isMenuLanguage(option.code));

  useEffect(() => { setSearchInput(query); }, [query]);
  useEffect(() => { setActiveTopicFilter("all"); }, [query]);
  useEffect(() => {
    setSelectedLanguage(isMenuLanguage(activeLanguageCode) ? activeLanguageCode : "en");
  }, [activeLanguageCode]);
  useEffect(() => {
    if ((!languageMenuOpen && !keyboardPromptVisible) || typeof window === "undefined") return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;

      if (languageMenuOpen && !languageMenuRef.current?.contains(target)) {
        setLanguageMenuOpen(false);
      }

      if (keyboardPromptVisible && !keyboardMenuRef.current?.contains(target)) {
        setKeyboardPromptVisible(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLanguageMenuOpen(false);
        setKeyboardPromptVisible(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [keyboardPromptVisible, languageMenuOpen]);

  const releaseSpeechAudio = useCallback((audio?: HTMLAudioElement | null, objectUrl?: string | null) => {
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.src = "";
    }

    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }, []);

  const stopSpeechPlayback = useCallback(() => {
    speechRequestIdRef.current += 1;
    ttsPlayingRef.current = false;
    speechAbortControllerRef.current?.abort();
    speechAbortControllerRef.current = null;

    const currentAudio = speechAudioRef.current;
    const currentUrl = speechAudioUrlRef.current;
    speechAudioRef.current = null;
    speechAudioUrlRef.current = null;
    releaseSpeechAudio(currentAudio, currentUrl);

    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, [releaseSpeechAudio]);

  const speakWithBrowserSynthesis = useCallback((
    text: string,
    languageCode: LanguageOption["code"],
    onEnd?: () => void,
  ) => {
    if (typeof window === "undefined" || !window.speechSynthesis || !text.trim()) {
      onEnd?.();
      return;
    }

    const speechConfig = getSpeechConfig(languageCode);
    const languageName = getLanguageOption(languageCode).label.toLowerCase();

    const findVoice = (voices: SpeechSynthesisVoice[]) => {
      const preferredVoice = speechConfig.preferredVoiceNames?.length
        ? voices.find((candidate) => {
            const lowerName = candidate.name.toLowerCase();
            const lowerUri = candidate.voiceURI.toLowerCase();
            return speechConfig.preferredVoiceNames!.some((hint) =>
              lowerName.includes(hint) || lowerUri.includes(hint),
            );
          })
        : undefined;

      if (preferredVoice) return preferredVoice;

      return voices.find((candidate) =>
        speechConfig.voicePrefixes.some((prefix) =>
          candidate.lang.toLowerCase().startsWith(prefix.toLowerCase()),
        ),
      ) || voices.find((candidate) =>
        candidate.lang.toLowerCase().startsWith(languageCode)
        || candidate.name.toLowerCase().includes(languageName)
        || candidate.voiceURI.toLowerCase().includes(languageName),
      );
    };

    const doSpeak = (voice?: SpeechSynthesisVoice) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = speechConfig.lang;
      if (voice) utterance.voice = voice;
      utterance.rate = speechConfig.rate ?? 0.95;
      utterance.pitch = speechConfig.pitch ?? 1;
      utterance.volume = 1;
      utterance.onend = () => { onEnd?.(); };
      utterance.onerror = () => { onEnd?.(); };
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    };

    // Voices may not be loaded yet — wait for them
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      doSpeak(findVoice(voices));
      return;
    }

    // Voices not loaded yet — listen for voiceschanged event with timeout
    let resolved = false;
    const onVoicesChanged = () => {
      if (resolved) return;
      resolved = true;
      window.speechSynthesis.removeEventListener("voiceschanged", onVoicesChanged);
      const loadedVoices = window.speechSynthesis.getVoices();
      doSpeak(findVoice(loadedVoices));
    };

    window.speechSynthesis.addEventListener("voiceschanged", onVoicesChanged);

    // Fallback: if voices never fire within 1.5s, speak without a specific voice
    window.setTimeout(() => {
      if (resolved) return;
      resolved = true;
      window.speechSynthesis.removeEventListener("voiceschanged", onVoicesChanged);
      doSpeak();
    }, 1500);
  }, []);

  const speakGreeting = useCallback(async (
    text: string,
    languageCode: LanguageOption["code"],
    onEnd?: () => void,
    purpose: SpeechPlaybackPurpose = "default",
  ) => {
    const trimmed = text.trim();
    if (typeof window === "undefined" || !trimmed) {
      onEnd?.();
      return;
    }

    stopSpeechPlayback();
    ttsPlayingRef.current = true;
    const requestId = speechRequestIdRef.current;
    const controller = new AbortController();
    speechAbortControllerRef.current = controller;

    // Wrap onEnd to clear ttsPlaying flag
    const wrappedOnEnd = () => {
      ttsPlayingRef.current = false;
      onEnd?.();
    };

    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          language: languageCode,
          purpose,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`TTS request failed with status ${response.status}`);
      }

      const audioBlob = await response.blob();
      if (controller.signal.aborted || requestId !== speechRequestIdRef.current || audioBlob.size === 0) {
        return;
      }

      const objectUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(objectUrl);
      audio.preload = "auto";
      speechAudioRef.current = audio;
      speechAudioUrlRef.current = objectUrl;

      const cleanupAudio = () => {
        if (speechAudioRef.current === audio) {
          speechAudioRef.current = null;
        }

        if (speechAudioUrlRef.current === objectUrl) {
          speechAudioUrlRef.current = null;
        }

        if (speechAbortControllerRef.current === controller) {
          speechAbortControllerRef.current = null;
        }

        releaseSpeechAudio(audio, objectUrl);
      };

      audio.onended = () => {
        cleanupAudio();
        if (requestId === speechRequestIdRef.current) {
          wrappedOnEnd();
        }
      };

      audio.onerror = () => {
        cleanupAudio();
        if (requestId !== speechRequestIdRef.current) return;
        speakWithBrowserSynthesis(trimmed, languageCode, wrappedOnEnd);
      };

      try {
        await audio.play();
      } catch {
        cleanupAudio();
        if (requestId !== speechRequestIdRef.current) return;
        speakWithBrowserSynthesis(trimmed, languageCode, wrappedOnEnd);
      }
    } catch {
      if (controller.signal.aborted || requestId !== speechRequestIdRef.current) {
        ttsPlayingRef.current = false;
        return;
      }

      if (speechAbortControllerRef.current === controller) {
        speechAbortControllerRef.current = null;
      }

      speakWithBrowserSynthesis(trimmed, languageCode, wrappedOnEnd);
    }
  }, [releaseSpeechAudio, speakWithBrowserSynthesis, stopSpeechPlayback]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!window.speechSynthesis) {
      return () => {
        stopSpeechPlayback();
      };
    }

    const loadVoices = () => {
      window.speechSynthesis.getVoices();
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      stopSpeechPlayback();
    };
  }, [stopSpeechPlayback]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const recognitionApi = window.SpeechRecognition || window.webkitSpeechRecognition;
    setVoiceInputSupported(Boolean(recognitionApi));

    return () => {
      voiceStoppedManuallyRef.current = true;
      voiceRecognitionRef.current?.abort();
      voiceRecognitionRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!languageModeEnabled) {
      setKeyboardPromptVisible(false);
      voiceStoppedManuallyRef.current = true;
      if (voiceSilenceTimerRef.current) { clearTimeout(voiceSilenceTimerRef.current); voiceSilenceTimerRef.current = null; }
      voiceHasSpokenRef.current = false;
      voiceRecognitionRef.current?.abort();
      voiceRecognitionRef.current = null;
      setVoiceInputActive(false);
      return;
    }
  }, [languageModeEnabled, selectedLanguage]);

  useEffect(() => {
    if (previousQueryRef.current === query) return;

    previousQueryRef.current = query;
    if (!pageSummaryPlaying) return;

    stopSpeechPlayback();
    setPageSummaryPlaying(false);
  }, [pageSummaryPlaying, query, stopSpeechPlayback]);

  useEffect(() => {
    if (!languageModeEnabled || pageLanguage === "en") {
      lastTranslationRequestRef.current = "";
      setTranslatedSnippets({});
      return;
    }

    const texts = collectTranslatableSnippets(worldSearch, posts, books, users);
    if (texts.length === 0) {
      lastTranslationRequestRef.current = "";
      setTranslatedSnippets({});
      return;
    }

    const requestKey = `${pageLanguage}|${texts.join("\u241E")}`;
    if (lastTranslationRequestRef.current === requestKey) return;

    let cancelled = false;
    lastTranslationRequestRef.current = requestKey;

    fetch("/api/translate-content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: pageLanguage,
        texts,
      }),
    })
      .then((response) => response.json() as Promise<{ translations?: string[] }>)
      .then((data) => {
        if (cancelled) return;

        const nextTranslations: Record<string, string> = {};
        texts.forEach((text, index) => {
          nextTranslations[text] = data.translations?.[index]?.trim() || text;
        });
        setTranslatedSnippets(nextTranslations);
      })
      .catch(() => {
        if (!cancelled) {
          setTranslatedSnippets({});
        }
      });

    return () => {
      cancelled = true;
    };
  }, [books, languageModeEnabled, pageLanguage, posts, users, worldSearch]);

  useEffect(() => {
    if (authLoading || !user) return;

    let cancelled = false;
    const fallbackLocation = mergeLocationContexts(
      inferSearchLocationContext(user),
      inferBrowserLocationContext(),
    );
    setLocationContext(fallbackLocation);

    if (!navigator.geolocation) {
      return () => { cancelled = true; };
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (cancelled) return;

        setLocationContext((current) => ({
          ...(current || fallbackLocation || { source: "browser" as const }),
          source: "browser",
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }));
      },
      () => {
        if (!cancelled) {
          setLocationContext(fallbackLocation);
        }
      },
      {
        enableHighAccuracy: false,
        maximumAge: 300000,
        timeout: 8000,
      },
    );

    return () => { cancelled = true; };
  }, [authLoading, user]);

  /* ── Fetch everything ── */
  useEffect(() => {
    if (authLoading || !user || !query) {
      setLocalMapResults([]);
      return;
    }

    let cancelled = false;
    const activeLocation = mergeLocationContexts(
      locationContext,
      mergeLocationContexts(inferSearchLocationContext(user), inferBrowserLocationContext()),
    );

    if (!activeLocation) {
      setLocalMapResults([]);
      return () => { cancelled = true; };
    }

    setLocalMapResults([]);

    void searchGooglePlaceResults(query, activeLocation)
      .then((results) => {
        if (!cancelled) {
          setLocalMapResults(results);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLocalMapResults([]);
        }
      });

    return () => { cancelled = true; };
  }, [authLoading, locationContext, query, user]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }

    if (!query) {
      setPosts([]); setBooks([]); setUsers([]);
      setWorldSearch(EMPTY_WORLD);
      setAi(EMPTY_AI); setAiLoading(false); setLoading(false);
      return;
    }

    const activeLocationContext = mergeLocationContexts(
      locationContext,
      mergeLocationContexts(inferSearchLocationContext(user), inferBrowserLocationContext()),
    );
    const worldSearchUrl = new URL("/api/world-search", window.location.origin);
    worldSearchUrl.searchParams.set("query", query);
    worldSearchUrl.searchParams.set("language", activeSearchLanguage);

    if (activeLocationContext?.countryCode) {
      worldSearchUrl.searchParams.set("countryCode", activeLocationContext.countryCode);
    }

    if (activeLocationContext?.countryName) {
      worldSearchUrl.searchParams.set("countryName", activeLocationContext.countryName);
    }

    if (activeLocationContext?.region) {
      worldSearchUrl.searchParams.set("region", activeLocationContext.region);
    }

    if (activeLocationContext?.city) {
      worldSearchUrl.searchParams.set("city", activeLocationContext.city);
    }

    if (typeof activeLocationContext?.latitude === "number") {
      worldSearchUrl.searchParams.set("latitude", String(activeLocationContext.latitude));
    }

    if (typeof activeLocationContext?.longitude === "number") {
      worldSearchUrl.searchParams.set("longitude", String(activeLocationContext.longitude));
    }

    let cancelled = false;
    setLoading(true);
    setAiLoading(true);
    setAi(EMPTY_AI);
    setError("");
    setExpandedCategory(null);
    setCategoryResults({});

    Promise.allSettled([
      api.get<{ books: Book[]; posts: PostOut[]; users: User[] }>(`/search/?q=${encodeURIComponent(query)}`),
      fetch(worldSearchUrl.toString()).then((r) => r.json() as Promise<WorldSearchPayload>),
    ])
      .then(([meiliRes, worldRes]) => {
        if (cancelled) return;

        const resolvedWorld = worldRes.status === "fulfilled" ? worldRes.value : EMPTY_WORLD;

        if (meiliRes.status === "fulfilled") {
          setPosts(meiliRes.value.posts || []);
          setBooks(meiliRes.value.books || []);
          setUsers(meiliRes.value.users || []);
        } else {
          setPosts([]);
          setBooks([]);
          setUsers([]);
        }
        setWorldSearch(resolvedWorld);

        setError(meiliRes.status === "rejected" ? "Search failed." : "");

        // Build context for AI
        const ctx: string[] = [];
        if (resolvedWorld.researchAnswer?.abstract)
          ctx.push(`DuckDuckGo: ${resolvedWorld.researchAnswer.heading} — ${resolvedWorld.researchAnswer.abstract}`);
        for (const k of resolvedWorld.knowledgeResults.slice(0, 5))
          ctx.push(`${k.source}: ${k.title} — ${k.description} (${k.url})`);
        if (resolvedWorld.dictionary) {
          const defs = resolvedWorld.dictionary.meanings.flatMap((m) => m.definitions).slice(0, 3);
          ctx.push(`Dictionary (${resolvedWorld.dictionary.word}): ${defs.join("; ")}`);
        }
        for (const qa of resolvedWorld.qaResults.slice(0, 3))
          ctx.push(`Stack Overflow: ${qa.title} — ${qa.link} (${qa.score} votes, ${qa.answerCount} answers)`);
        for (const m of resolvedWorld.mapResults.slice(0, 2))
          ctx.push(`Map: ${m.title} — ${m.subtitle}`);

        // Fire AI request
        fetch("/api/ai-research", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query,
            context: ctx.join("\n"),
            language: activeSearchLanguage,
          }),
        })
          .then((r) => r.json())
          .then((data: AIResearchPayload) => { if (!cancelled) setAi(data); })
          .catch(() => {})
          .finally(() => { if (!cancelled) setAiLoading(false); });
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Search failed.");
        setPosts([]); setBooks([]); setUsers([]);
        setWorldSearch(EMPTY_WORLD); setAiLoading(false);
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [activeSearchLanguage, authLoading, locationContext, query, user]);

  // Speak completion greeting after voice-initiated search finishes loading
  useEffect(() => {
    if (!voiceSearchInitiatedRef.current) return;
    if (loading || aiLoading) return;
    // Search has finished loading — speak the greeting
    voiceSearchInitiatedRef.current = false;
    const greeting = getVoiceSearchCompleteGreeting(activeSearchLanguage);
    speakGreeting(greeting, activeSearchLanguage, undefined, "summary");
  }, [loading, aiLoading, activeSearchLanguage, speakGreeting]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    executeSearch(searchInput);
  };

  const handleNextStep = (stepQuery: string) => {
    const params = new URLSearchParams({ q: stepQuery });
    if (selectedLanguage !== "en") {
      params.set("lang", selectedLanguage);
    }
    router.push(`/dashboard/search?${params.toString()}`);
  };

  const translateSnippet = useCallback((value: string | null | undefined) => {
    if (!value) return "";
    if (!languageModeEnabled || pageLanguage === "en") return value;
    return translatedSnippets[value.trim()] || value;
  }, [languageModeEnabled, pageLanguage, translatedSnippets]);

  const announceLanguageSelection = useCallback((languageCode: LanguageOption["code"]) => {
    const option = getLanguageOption(languageCode);
    const nativeLabel = languageCode === "en" ? "English" : (LANGUAGE_NATIVE_LABELS[languageCode] || option.nativeLabel);
    const modeMessage = nativeLabel;

    // 1. Show zoom animation with native script symbol
    setLanguageZoomSymbol({ visible: true, text: nativeLabel });

    // 2. Speak the voice announcement
    const voiceMessage = getLanguageModeEnabledPrompt(languageCode);
    speakGreeting(voiceMessage, languageCode, undefined, "announcement");

    // 3. After zoom animation (1.5s), hide zoom and show toast
    window.setTimeout(() => {
      setLanguageZoomSymbol({ visible: false, text: "" });
      setLanguageModeToast({ visible: true, message: modeMessage });

      // 4. Auto-dismiss toast after 3s
      window.setTimeout(() => {
        setLanguageModeToast({ visible: false, message: "" });
      }, 3000);
    }, 1500);
  }, [speakGreeting]);

  const handleLanguageChange = (languageCode: string) => {
    if (!isSupportedLanguage(languageCode)) return;
    const isSameLanguage = languageCode === selectedLanguage;

    setLanguageMenuOpen(false);
    setKeyboardPromptVisible(false);

    if (isSameLanguage) {
      return;
    }

    voiceStoppedManuallyRef.current = true;
    if (voiceSilenceTimerRef.current) { clearTimeout(voiceSilenceTimerRef.current); voiceSilenceTimerRef.current = null; }
    voiceHasSpokenRef.current = false;
    voiceRecognitionRef.current?.abort();
    voiceRecognitionRef.current = null;
    setVoiceInputActive(false);
    setPageSummaryPlaying(false);

    stopSpeechPlayback();

    setSelectedLanguage(languageCode);
    const nextParams = new URLSearchParams(searchParams.toString());
    if (languageCode === "en") {
      nextParams.delete("lang");
    } else {
      nextParams.set("lang", languageCode);
    }
    const nextHref = nextParams.toString()
      ? `/dashboard/search?${nextParams.toString()}`
      : "/dashboard/search";
    router.replace(nextHref, { scroll: false });

    announceLanguageSelection(languageCode);
  };

  const updateSearchInputWithSelection = useCallback((nextValue: string, caretPosition: number) => {
    setSearchInput(nextValue);
    window.requestAnimationFrame(() => {
      const input = searchInputRef.current;
      if (!input) return;
      input.focus();
      input.setSelectionRange(caretPosition, caretPosition);
    });
  }, []);

  const handleInsertKeyboardText = useCallback((text: string) => {
    const input = searchInputRef.current;
    if (!input) {
      setSearchInput((current) => `${current}${text}`);
      return;
    }

    const start = input.selectionStart ?? searchInput.length;
    const end = input.selectionEnd ?? searchInput.length;
    const nextValue = `${searchInput.slice(0, start)}${text}${searchInput.slice(end)}`;
    updateSearchInputWithSelection(nextValue, start + text.length);
  }, [searchInput, updateSearchInputWithSelection]);

  const handleKeyboardBackspace = useCallback(() => {
    const input = searchInputRef.current;
    if (!input) {
      setSearchInput((current) => current.slice(0, -1));
      return;
    }

    const start = input.selectionStart ?? searchInput.length;
    const end = input.selectionEnd ?? searchInput.length;
    if (start !== end) {
      const nextValue = `${searchInput.slice(0, start)}${searchInput.slice(end)}`;
      updateSearchInputWithSelection(nextValue, start);
      return;
    }

    if (start === 0) return;
    const previousIndex = [...searchInput.slice(0, start)].length > 0
      ? searchInput.slice(0, start).length - 1
      : 0;
    const nextValue = `${searchInput.slice(0, previousIndex)}${searchInput.slice(end)}`;
    updateSearchInputWithSelection(nextValue, previousIndex);
  }, [searchInput, updateSearchInputWithSelection]);

  const executeSearch = useCallback((rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;
    saveRecentSearch(trimmed);
    const params = new URLSearchParams({ q: trimmed });
    if (selectedLanguage !== "en") {
      params.set("lang", selectedLanguage);
    }
    router.push(`/dashboard/search?${params.toString()}`);
  }, [router, selectedLanguage]);

  const exploreCategoryInPlace = useCallback((cardKey: string, categoryQuery: string) => {
    if (expandedCategory === cardKey) {
      setExpandedCategory(null);
      return;
    }
    setExpandedCategory(cardKey);

    if (categoryResults[cardKey]?.data && !categoryResults[cardKey]?.loading) return;

    setCategoryResults((prev) => ({ ...prev, [cardKey]: { loading: true, data: EMPTY_WORLD } }));

    const url = new URL("/api/world-search", window.location.origin);
    url.searchParams.set("query", categoryQuery);
    url.searchParams.set("language", activeSearchLanguage);

    fetch(url.toString())
      .then((r) => r.json() as Promise<WorldSearchPayload>)
      .then((data) => {
        setCategoryResults((prev) => ({ ...prev, [cardKey]: { loading: false, data } }));
      })
      .catch(() => {
        setCategoryResults((prev) => ({ ...prev, [cardKey]: { loading: false, data: EMPTY_WORLD } }));
      });
  }, [expandedCategory, categoryResults, activeSearchLanguage]);

  const handleVoiceInputToggle = () => {
    if (typeof window === "undefined") return;

    const recognitionApi = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!recognitionApi) return;
    const voiceLanguage = activeSearchLanguage;

    if (pageSummaryPlaying) {
      stopSpeechPlayback();
      setPageSummaryPlaying(false);
    }

    // User clicked stop — shut down and auto-search if there's text
    if (voiceInputActive) {
      voiceStoppedManuallyRef.current = true;
      if (voiceSilenceTimerRef.current) { clearTimeout(voiceSilenceTimerRef.current); voiceSilenceTimerRef.current = null; }
      stopSpeechPlayback();
      voiceRecognitionRef.current?.stop();
      voiceRecognitionRef.current = null;
      setVoiceInputActive(false);

      // Auto-search on manual stop if there's text
      const currentText = searchInputRef.current?.value?.trim() || searchInput.trim();
      if (currentText) {
        voiceSearchInitiatedRef.current = true;
        window.setTimeout(() => executeSearch(currentText), 150);
      }
      voiceHasSpokenRef.current = false;
      return;
    }

    voiceStoppedManuallyRef.current = false;
    voiceHasSpokenRef.current = false;

    const recognition = new recognitionApi();
    recognition.lang = getSpeechConfig(voiceLanguage).lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      // Ignore any results while TTS is still playing (echo protection)
      if (ttsPlayingRef.current) return;

      // Rebuild full transcript from all results each time (avoids double-counting)
      const parts: string[] = [];
      for (let index = 0; index < event.results.length; index += 1) {
        const result = event.results[index];
        const text = result?.[0]?.transcript || "";
        if (text) parts.push(text);
      }

      const display = parts.join(" ").replace(/\s+/g, " ").trim();
      if (display) {
        setSearchInput(display);
        voiceHasSpokenRef.current = true;

        // Reset silence timer — user is still speaking
        if (voiceSilenceTimerRef.current) { clearTimeout(voiceSilenceTimerRef.current); }
        voiceSilenceTimerRef.current = setTimeout(() => {
          // 4s of silence after user spoke — ask "Is it completed?"
          if (!voiceStoppedManuallyRef.current && voiceHasSpokenRef.current) {
            askVoiceCompletion(voiceLanguage, display);
          }
        }, 4000);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech" || event.error === "aborted") return;
      voiceStoppedManuallyRef.current = true;
      setVoiceInputActive(false);
      voiceRecognitionRef.current = null;
    };

    recognition.onend = () => {
      if (voiceStoppedManuallyRef.current || !voiceRecognitionRef.current) {
        setVoiceInputActive(false);
        voiceRecognitionRef.current = null;
        return;
      }
      // Browser auto-stopped — restart
      try { recognition.start(); } catch { setVoiceInputActive(false); voiceRecognitionRef.current = null; }
    };

    voiceRecognitionRef.current = recognition;
    setKeyboardPromptVisible(false);
    setVoiceInputActive(true);

    // Speak greeting first, then start recognition AFTER TTS finishes
    // This prevents the mic from picking up the AI's voice output
    speakGreeting(getVoiceListeningPrompt(voiceLanguage), voiceLanguage, () => {
      if (voiceStoppedManuallyRef.current || !voiceRecognitionRef.current) return;
      // Clear any text that might have been captured, then wait 600ms
      // for speaker audio to fully dissipate before starting mic
      setSearchInput("");
      window.setTimeout(() => {
        if (voiceStoppedManuallyRef.current || !voiceRecognitionRef.current) return;
        try { recognition.start(); } catch { voiceRecognitionRef.current = null; setVoiceInputActive(false); }
      }, 600);
    }, "listening");
  };

  const askVoiceCompletion = (languageCode: string, spokenText: string) => {
    if (voiceStoppedManuallyRef.current) return;

    // Pause main recognition
    voiceRecognitionRef.current?.stop();
    voiceRecognitionRef.current = null;

    // Ask "Is it completed?" via TTS, then listen for answer
    speakGreeting(getVoiceCompletionPrompt(languageCode), languageCode, () => {
      if (voiceStoppedManuallyRef.current) return;

      const recognitionApi = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!recognitionApi) { executeSearch(spokenText); setVoiceInputActive(false); return; }

      const confirmRecognition = new recognitionApi();
      confirmRecognition.lang = getSpeechConfig(languageCode).lang;
      confirmRecognition.continuous = false;
      confirmRecognition.interimResults = false;
      confirmRecognition.maxAlternatives = 1;

      let heardResponse = "";
      confirmRecognition.onresult = (event) => {
        for (let i = 0; i < event.results.length; i++) {
          heardResponse += (event.results[i]?.[0]?.transcript || "") + " ";
        }
        heardResponse = heardResponse.trim();
      };

      confirmRecognition.onerror = () => { heardResponse = ""; };

      confirmRecognition.onend = () => {
        if (voiceStoppedManuallyRef.current) { setVoiceInputActive(false); return; }

        if (isAffirmativeVoiceResponse(heardResponse, languageCode)) {
          // User said search — execute search
          setVoiceInputActive(false);
          voiceHasSpokenRef.current = false;
          voiceSearchInitiatedRef.current = true;
          executeSearch(spokenText);
        } else {
          // User said no or continued speaking — resume listening
          voiceHasSpokenRef.current = true;
          handleVoiceInputToggle(); // restart voice session
        }
      };

      voiceRecognitionRef.current = confirmRecognition;
      try { confirmRecognition.start(); } catch { executeSearch(spokenText); setVoiceInputActive(false); }
    }, "confirmation");
  };

  const handleOpenLanguageKeyboard = () => {
    if (selectedLanguage === "en" || (LANGUAGE_KEYBOARD_LAYOUTS[selectedLanguage]?.length ?? 0) === 0) {
      return;
    }

    const input = searchInputRef.current;
    if (!input) return;

    setLanguageMenuOpen(false);
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    setKeyboardPromptVisible((current) => !current);
  };

  const displayMapResults = localMapResults.length > 0
    ? localMapResults
    : filterFallbackMapResults(worldSearch.mapResults, locationContext);
  const selectedLanguageFullLabel = getLanguageFullLabel(selectedLanguage);
  const activeKeyboardLayout = LANGUAGE_KEYBOARD_LAYOUTS[selectedLanguage] || [];
  const canOpenLanguageKeyboard = languageModeEnabled
    && selectedLanguage !== "en"
    && activeKeyboardLayout.length > 0;
  const showLanguageKeyboard = languageModeEnabled
    && keyboardPromptVisible
    && selectedLanguage !== "en"
    && activeKeyboardLayout.length > 0;

  const totalResults = posts.length + books.length + users.length +
    worldSearch.knowledgeResults.length + displayMapResults.length +
    worldSearch.qaResults.length + (worldSearch.researchAnswer ? 1 : 0) +
    (worldSearch.dictionary ? 1 : 0) + (worldSearch.entityProfile ? 1 : 0) +
    worldSearch.imageResults.length + worldSearch.relatedQuestions.length;

  const hasAi = ai.greeting || ai.answer;
  const entityProfile = worldSearch.entityProfile;
  const entityFacts = entityProfile ? sortEntityFacts(entityProfile.facts) : [];
  const entityHeroFacts = entityFacts.slice(0, 4);
  const heroFactKeys = new Set(entityHeroFacts.map((fact) => `${fact.label}:${fact.value}`));
  const entityDetailFacts = entityFacts
    .filter((fact) => !heroFactKeys.has(`${fact.label}:${fact.value}`))
    .slice(0, 8);
  const entityProfiles = entityProfile ? sortEntityProfiles(entityProfile.profiles).slice(0, 6) : [];
  const entityTimeline = entityProfile?.timeline.slice(0, 8) || [];
  const entitySuggestedSearches = worldSearch.suggestedSearches.slice(0, 8);
  const entityPrimaryLink = entityProfiles[0]?.url || worldSearch.knowledgeResults[0]?.url;
  const entityGalleryImages = (() => {
    if (!entityProfile) return [] as SearchImageResult[];
    const seen = new Set<string>(entityProfile.image ? [entityProfile.image] : []);
    return worldSearch.imageResults.filter((item) => {
      const key = item.image || item.thumbnail || item.url;
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 4);
  })();
  const relatedTopicLinks = worldSearch.researchAnswer?.relatedTopics || [];
  const bookSectorSuggestions = [...new Set(
    books
      .map((book) => formatSectorLabel(book.sector))
      .filter(Boolean),
  )].slice(0, 4);
  const articleResultCount =
    (worldSearch.researchAnswer ? 1 : 0)
    + ai.resourceBriefs.length
    + worldSearch.knowledgeResults.length
    + relatedTopicLinks.length;
  const explorerResultCount =
    articleResultCount
    + ai.videoSuggestions.length
    + worldSearch.qaResults.length
    + displayMapResults.length
    + posts.length
    + books.length
    + users.length;
  const sectionFilters = [
    { id: "all", label: "All", count: explorerResultCount },
    { id: "articles", label: "Articles", count: articleResultCount },
    { id: "videos", label: uiText.quickLinks.videos, count: ai.videoSuggestions.length },
    { id: "community", label: uiText.communityQa, count: worldSearch.qaResults.length },
    { id: "places", label: uiText.places, count: displayMapResults.length },
    { id: "books", label: uiText.books, count: books.length },
    { id: "people", label: uiText.people, count: users.length },
    { id: "posts", label: uiText.posts, count: posts.length },
  ].filter((section) => section.id === "all" || section.count > 0);
  const topicExplorerCards: Array<{
    key: string;
    label: string;
    description: string;
    query: string;
    icon: typeof Sparkles;
  }> = [];
  const seenExplorerQueries = new Set<string>();
  const addTopicExplorerCard = (
    key: string,
    label: string,
    description: string,
    nextQuery: string,
    icon: typeof Sparkles,
  ) => {
    const normalizedQuery = nextQuery.trim().toLowerCase();
    if (!normalizedQuery || seenExplorerQueries.has(normalizedQuery)) return;
    seenExplorerQueries.add(normalizedQuery);
    topicExplorerCards.push({ key, label, description, query: nextQuery.trim(), icon });
  };

  // Strip known category suffixes so clicking a card doesn't stack modifiers
  const CATEGORY_SUFFIXES = [
    "around the world",
    "latest news",
    "detailed article",
    "people organizations",
    "places geography",
    "video guide",
  ];
  const baseQuery = CATEGORY_SUFFIXES.reduce(
    (q, suffix) => q.replace(new RegExp(`\\s+${suffix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i"), ""),
    query,
  ).trim() || query;

  for (const step of ai.nextSteps.slice(0, 4)) {
    addTopicExplorerCard(
      `ai-step-${step.query}`,
      step.label,
      step.reason || `Explore another angle connected to ${baseQuery}.`,
      step.query,
      Compass,
    );
  }

  for (const suggestion of entitySuggestedSearches.slice(0, 4)) {
    addTopicExplorerCard(
      `entity-suggestion-${suggestion}`,
      suggestion,
      entityProfile
        ? `Open a focused result page for ${suggestion} and see how it connects to ${entityProfile.name}.`
        : `Explore ${suggestion} next.`,
      suggestion,
      UserRound,
    );
  }

  for (const sector of bookSectorSuggestions) {
    addTopicExplorerCard(
      `sector-${sector}`,
      sector,
      `Focus the search on the ${sector.toLowerCase()} side of ${baseQuery}.`,
      `${baseQuery} ${sector}`,
      BookOpen,
    );
  }

  [
    {
      key: "global-overview",
      label: "Global overview",
      description: `See the big picture, context, and worldwide signals for ${baseQuery}.`,
      query: `${baseQuery} around the world`,
      icon: Globe,
    },
    {
      key: "latest-news",
      label: "Latest developments",
      description: `Pull in newer updates, trends, and current coverage for ${baseQuery}.`,
      query: `${baseQuery} latest news`,
      icon: Sparkles,
    },
    {
      key: "deep-dive",
      label: "Deep-dive articles",
      description: `Surface explainers, references, and long-form reading on ${baseQuery}.`,
      query: `${baseQuery} detailed article`,
      icon: BrainCircuit,
    },
    {
      key: "people-organizations",
      label: "People and groups",
      description: `Find experts, teams, and organisations linked to ${baseQuery}.`,
      query: `${baseQuery} people organizations`,
      icon: UserRound,
    },
    {
      key: "places-geography",
      label: "Places and geography",
      description: `Look at where ${baseQuery} is happening or matters most.`,
      query: `${baseQuery} places geography`,
      icon: MapPinned,
    },
    {
      key: "videos-guides",
      label: "Videos and guides",
      description: `Open the explainers, tutorials, and visual walkthroughs for ${baseQuery}.`,
      query: `${baseQuery} video guide`,
      icon: Play,
    },
  ].forEach((card) => addTopicExplorerCard(card.key, card.label, card.description, card.query, card.icon));

  const visibleTopicExplorerCards = topicExplorerCards.slice(0, 6);
  const pageSummaryText = [
    ai.greeting ? getConciseSpeechSummary(ai.greeting, 1) : "",
    ai.answer ? getConciseSpeechSummary(ai.answer, 2) : "",
    !ai.answer && worldSearch.researchAnswer?.abstract
      ? getConciseSpeechSummary(translateSnippet(worldSearch.researchAnswer.abstract), 2)
      : "",
    !ai.answer && !worldSearch.researchAnswer?.abstract && query && totalResults > 0
      ? uiText.sourcesFound(totalResults)
      : "",
  ]
    .filter(Boolean)
    .join(" ")
    .trim();
  const showTopicSection = (sectionId: string) => activeTopicFilter === "all" || activeTopicFilter === sectionId;

  const handlePageSummaryToggle = () => {
    if (typeof window === "undefined") return;

    if (pageSummaryPlaying) {
      stopSpeechPlayback();
      setPageSummaryPlaying(false);
      return;
    }

    if (!pageSummaryText) return;

    setPageSummaryPlaying(true);
    speakGreeting(pageSummaryText, activeSearchLanguage, () => {
      setPageSummaryPlaying(false);
    }, "summary");
  };

  return (
    <div className="min-h-screen bg-[#060610] text-gray-100 font-sans selection:bg-purple-500/30">
      <NebulaBackground />
      {/* ── Language zoom animation overlay ── */}
      {languageZoomSymbol.visible && (
        <div className="pointer-events-none fixed inset-0 z-[200]">
          <div className="absolute inset-0 bg-[#050814]/60 backdrop-blur-lg transition-opacity duration-500" />
          <div className="absolute inset-0 flex items-center justify-center px-6">
            <div className="animate-language-zoom text-center">
              <div className="text-6xl font-bold tracking-[0.06em] text-white drop-shadow-[0_0_60px_rgba(103,232,249,0.4)] sm:text-8xl md:text-9xl">
                {languageZoomSymbol.text}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Language mode toast notification ── */}
      {languageModeToast.visible && (
        <div className="pointer-events-none fixed inset-x-0 top-8 z-[201] flex justify-center">
          <div className="animate-ios-slide-up rounded-2xl border border-cyan-300/20 bg-[#0d1228]/90 backdrop-blur-2xl px-6 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
            <span className="text-sm font-semibold tracking-wide text-cyan-200">
              {languageModeToast.message}
            </span>
          </div>
        </div>
      )}

      {/* ── Search bar ── */}
      <div className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#060610]/92 backdrop-blur-2xl">
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-4 sm:px-6">
          <div className="flex w-full flex-wrap items-center gap-3 lg:max-w-5xl">
          <AppBackButton
            fallbackHref="/dashboard"
            className={`rounded-xl border border-white/10 bg-white/[0.04] p-3 hover:bg-white/[0.08] ${SWIFTUI_SOFT_PRESS_CLASS}`}
            iconClassName="text-gray-300"
          />
          <div className="relative min-w-0 flex-1">
          <form onSubmit={(e) => { setSuggestionsOpen(false); handleSubmit(e); }} className={`flex overflow-visible rounded-xl border bg-white/[0.07] backdrop-blur-md transition-all duration-300 ${
            voiceInputActive
              ? "border-cyan-400/60 shadow-[0_0_24px_rgba(34,211,238,0.2),0_0_48px_rgba(34,211,238,0.08)] ring-1 ring-cyan-400/20"
              : "border-purple-500/20 shadow-[0_10px_30px_rgba(0,0,0,0.22)]"
          }`}>
            <input
              ref={searchInputRef}
              value={searchInput}
              onChange={(e) => { setSearchInput(e.target.value); setSuggestionsOpen(true); }}
              onFocus={() => setSuggestionsOpen(true)}
              type="search"
              lang={pageLanguage}
              dir="auto"
              autoComplete="off"
              placeholder={voiceInputActive ? getVoiceInputLabel(pageLanguage, true) : uiText.searchPlaceholder}
              className={`min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none ${
                voiceInputActive
                  ? "text-cyan-100 placeholder:text-cyan-300/60"
                  : "text-white placeholder:text-gray-400"
              }`}
            />
            {voiceInputActive && (
              <div className="flex items-center gap-2 px-3">
                <div className="flex items-center gap-[3px]">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className="inline-block w-[3px] rounded-full bg-cyan-400"
                      style={{
                        animation: `voiceBar 0.8s ease-in-out ${i * 0.12}s infinite alternate`,
                      }}
                    />
                  ))}
                </div>
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.6)]" />
                <span className="text-xs font-semibold tracking-wide text-cyan-300">
                  {`${getVoiceInputLabel(pageLanguage, true)} ${getDisplayLanguageLabel(activeSearchLanguage)}`}
                </span>
                <style>{`
                  @keyframes voiceBar {
                    0% { height: 4px; opacity: 0.4; }
                    100% { height: 16px; opacity: 1; }
                  }
                `}</style>
              </div>
            )}
            <div className="flex shrink-0 items-center gap-1.5 border-l border-white/10 px-2">
              {voiceInputSupported && (
                <button
                  type="button"
                  onClick={handleVoiceInputToggle}
                  aria-pressed={voiceInputActive}
                  aria-label={getVoiceInputLabel(pageLanguage, voiceInputActive)}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 ${
                    voiceInputActive
                      ? SWIFTUI_PRESS_CLASS
                      : SWIFTUI_SOFT_PRESS_CLASS
                  } ${
                    voiceInputActive
                      ? "border-cyan-300/50 bg-cyan-400/20 text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.25)] animate-pulse"
                      : "border-white/10 bg-white/[0.05] text-white hover:bg-white/[0.09]"
                  }`}
                  title={getVoiceInputLabel(pageLanguage, voiceInputActive)}
                  style={SWIFTUI_TOUCH_BUTTON_STYLE}
                >
                  <Mic size={14} />
                </button>
              )}
              {canOpenLanguageKeyboard && (
                <div ref={keyboardMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={handleOpenLanguageKeyboard}
                    aria-pressed={showLanguageKeyboard}
                    aria-label={getKeyboardLabel(pageLanguage)}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ${
                      showLanguageKeyboard
                        ? SWIFTUI_PRESS_CLASS
                        : SWIFTUI_SOFT_PRESS_CLASS
                    } ${
                      showLanguageKeyboard
                        ? "border-cyan-300/45 bg-cyan-400/15 text-cyan-100 shadow-[0_10px_24px_rgba(34,211,238,0.14)]"
                        : "border-white/10 bg-white/[0.05] text-white hover:bg-white/[0.09]"
                    }`}
                    title={getKeyboardLabel(pageLanguage)}
                    style={SWIFTUI_TOUCH_BUTTON_STYLE}
                  >
                    <Keyboard size={14} />
                  </button>
                  {showLanguageKeyboard && (
                    <div
                      className="absolute right-0 top-[calc(100%+0.6rem)] z-[90]"
                      style={{ width: "min(92vw, 34rem)" }}
                    >
                      <div className="relative overflow-hidden rounded-[28px] border border-cyan-200/16 bg-[linear-gradient(160deg,rgba(13,18,40,0.97),rgba(20,25,54,0.95),rgba(49,27,90,0.9))] p-3 shadow-[0_24px_60px_rgba(0,0,0,0.46)] backdrop-blur-2xl">
                        <div className="absolute -top-2 right-4 h-4 w-4 rotate-45 rounded-tl-[4px] border-l border-t border-cyan-200/20 bg-[#121a37]" />
                        <div className="mb-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5">
                          <span className="min-w-0 flex-1 truncate text-sm text-white" dir="auto">
                            {searchInput || <span className="text-gray-500">{uiText.searchPlaceholder}</span>}
                          </span>
                          <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-violet-300">
                            {LANGUAGE_NATIVE_LABELS[selectedLanguage] || selectedLanguage.toUpperCase()}
                          </span>
                        </div>

                        <div className="mb-3 flex flex-wrap items-center gap-2">
                          {voiceInputSupported && (
                            <button
                              type="button"
                              onClick={handleVoiceInputToggle}
                              aria-pressed={voiceInputActive}
                              className={`rounded-full border px-3.5 py-2 text-xs font-medium ${
                                voiceInputActive ? SWIFTUI_PRESS_CLASS : SWIFTUI_SOFT_PRESS_CLASS
                              } ${
                                voiceInputActive
                                  ? "border-cyan-300/45 bg-cyan-400/15 text-cyan-100 shadow-[0_10px_24px_rgba(34,211,238,0.14)]"
                                  : "border-white/10 bg-white/[0.06] text-white hover:bg-white/[0.09]"
                              }`}
                              title={getVoiceListeningPrompt(activeSearchLanguage)}
                              style={SWIFTUI_TOUCH_BUTTON_STYLE}
                            >
                              <span className="inline-flex items-center gap-2">
                                <Mic size={14} />
                                <span>{getVoiceInputLabel(pageLanguage, voiceInputActive)}</span>
                              </span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleInsertKeyboardText(" ")}
                            className={`rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.09] ${SWIFTUI_SOFT_PRESS_CLASS}`}
                            style={SWIFTUI_TOUCH_BUTTON_STYLE}
                          >
                            {getKeyboardActionLabel(pageLanguage, "space")}
                          </button>
                          <button
                            type="button"
                            onClick={handleKeyboardBackspace}
                            className={`rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.09] ${SWIFTUI_SOFT_PRESS_CLASS}`}
                            style={SWIFTUI_TOUCH_BUTTON_STYLE}
                          >
                            {getKeyboardActionLabel(pageLanguage, "backspace")}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSearchInput("")}
                            className={`rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.09] ${SWIFTUI_SOFT_PRESS_CLASS}`}
                            style={SWIFTUI_TOUCH_BUTTON_STYLE}
                          >
                            {getKeyboardActionLabel(pageLanguage, "clear")}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setKeyboardPromptVisible(false);
                              executeSearch(searchInput);
                            }}
                            className={`rounded-full border border-violet-300/30 bg-violet-500/20 px-4 py-2 text-xs font-semibold text-violet-100 hover:bg-violet-500/25 ${SWIFTUI_SOFT_PRESS_CLASS}`}
                            style={SWIFTUI_TOUCH_BUTTON_STYLE}
                          >
                            {getKeyboardActionLabel(pageLanguage, "search")}
                          </button>
                          <button
                            type="button"
                            onClick={() => setKeyboardPromptVisible(false)}
                            className={`rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.09] ${SWIFTUI_SOFT_PRESS_CLASS}`}
                            style={SWIFTUI_TOUCH_BUTTON_STYLE}
                          >
                            {getKeyboardActionLabel(pageLanguage, "close")}
                          </button>
                        </div>

                        <div className="max-h-[min(52vh,24rem)] overflow-y-auto pr-1">
                          <div className="space-y-1.5 sm:space-y-2">
                            {activeKeyboardLayout.map((row, rowIndex) => (
                              <div key={`${selectedLanguage}-row-${rowIndex}`} className="flex flex-wrap justify-center gap-1 sm:gap-2">
                                {row.map((key) => {
                                  const display = typeof key === "string" ? key : key.display;
                                  const insert = typeof key === "string" ? key : key.insert;
                                  const isMatra = typeof key !== "string";
                                  return (
                                    <button
                                      key={`${selectedLanguage}-${rowIndex}-${display}`}
                                      type="button"
                                      onClick={() => handleInsertKeyboardText(insert)}
                                      className={`min-w-[34px] rounded-xl border px-2.5 py-2 text-lg sm:min-w-[40px] sm:px-3 sm:py-2.5 sm:text-xl ${SWIFTUI_KEY_PRESS_CLASS} ${
                                        isMatra
                                          ? "border-cyan-400/15 bg-cyan-500/[0.06] text-cyan-100 hover:border-cyan-300/30 hover:bg-cyan-500/[0.12]"
                                          : "border-white/10 bg-white/[0.06] text-white hover:border-violet-300/30 hover:bg-white/[0.1]"
                                      }`}
                                      style={SWIFTUI_TOUCH_BUTTON_STYLE}
                                    >
                                      {display}
                                    </button>
                                  );
                                })}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              <div ref={languageMenuRef} className="relative">
                <button
                  ref={languageMenuButtonRef}
                  type="button"
                  onClick={() => {
                    setKeyboardPromptVisible(false);
                    setLanguageMenuOpen((current) => !current);
                  }}
                  aria-haspopup="dialog"
                  aria-expanded={languageMenuOpen}
                  aria-label={selectedLanguage === "en" ? uiText.chooseLanguage : selectedLanguageFullLabel}
                  className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full border ${
                    languageMenuOpen || showLanguageKeyboard
                      ? SWIFTUI_PRESS_CLASS
                      : SWIFTUI_SOFT_PRESS_CLASS
                  } ${
                    languageMenuOpen || showLanguageKeyboard
                      ? "border-violet-200/80 bg-[linear-gradient(135deg,rgba(251,191,36,0.28),rgba(96,165,250,0.22),rgba(139,92,246,0.34))] shadow-[0_12px_30px_rgba(139,92,246,0.28)]"
                      : selectedLanguage !== "en"
                        ? "border-cyan-200/55 bg-[linear-gradient(135deg,rgba(251,191,36,0.22),rgba(56,189,248,0.18),rgba(99,102,241,0.26))] shadow-[0_10px_26px_rgba(56,189,248,0.18)] hover:brightness-110"
                        : "border-cyan-200/35 bg-[linear-gradient(135deg,rgba(251,191,36,0.16),rgba(56,189,248,0.12),rgba(59,130,246,0.18))] shadow-[0_8px_20px_rgba(56,189,248,0.12)] hover:brightness-110"
                  }`}
                  title={selectedLanguage === "en" ? uiText.chooseLanguage : selectedLanguageFullLabel}
                  style={SWIFTUI_TOUCH_BUTTON_STYLE}
                >
                  <ClearTranslateIcon className="pointer-events-none h-[22px] w-[22px]" />
                  <span className="pointer-events-none absolute -bottom-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-[#060610] bg-[#0b1630] p-[2px] shadow-[0_6px_16px_rgba(0,0,0,0.28)]">
                    <LanguageFlagMark code={selectedLanguage} className="h-full w-full rounded-full" />
                  </span>
                </button>
                {languageMenuOpen && (
                  <div className="absolute right-0 top-[calc(100%+0.5rem)] z-[80] origin-top-right animate-ios-scale-in">
                    {/* Arrow pointing up */}
                    <div className="absolute -top-2 right-4 h-4 w-4 rotate-45 rounded-tl-[3px] border-l border-t border-cyan-200/20 bg-[#0d1228]" />
                    {/* Dropdown box */}
                    <div className="relative rounded-2xl border border-cyan-200/16 bg-[#0d1228]/95 backdrop-blur-2xl p-3 shadow-[0_20px_50px_rgba(0,0,0,0.4)] min-w-[280px] sm:min-w-[420px]">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-gray-500 mb-2.5 px-1">{uiText.chooseLanguage}</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {menuLanguageOptions.map((option) => {
                          const isActive = option.code === selectedLanguage;
                          return (
                            <button
                              key={option.code}
                              type="button"
                              onClick={() => handleLanguageChange(option.code)}
                              title={formatLanguageOptionLabel(option)}
                              className={`${SWIFTUI_SOFT_PRESS_CLASS} flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all ${
                                isActive
                                  ? "bg-cyan-500/15 border border-cyan-300/30 shadow-[0_0_20px_rgba(103,232,249,0.15)]"
                                  : "hover:bg-white/[0.06] border border-transparent"
                              }`}
                              style={SWIFTUI_TOUCH_BUTTON_STYLE}
                            >
                              <LanguageFlagMark code={option.code} className="h-8 w-8" />
                              <span className={`text-xs font-bold ${isActive ? "text-cyan-200" : "text-white/80"}`}>
                                {getLanguageShortLabel(option.code)}
                              </span>
                              <span className="text-[10px] text-gray-400 leading-tight text-center">
                                {getDisplayLanguageLabel(option.code)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <button
              type="submit"
              className={`flex w-14 shrink-0 items-center justify-center bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-500 hover:to-blue-500 ${SWIFTUI_SOFT_PRESS_CLASS}`}
              aria-label="Search"
              style={SWIFTUI_TOUCH_BUTTON_STYLE}
            >
              <Globe size={20} />
            </button>
          </form>
          <SearchSuggestions
            query={searchInput}
            visible={suggestionsOpen && !voiceInputActive}
            onSelect={(value) => { setSearchInput(value); setSuggestionsOpen(false); executeSearch(value); }}
            onNavigate={(url) => { setSuggestionsOpen(false); window.open(url, "_blank"); }}
            onClose={() => setSuggestionsOpen(false)}
          />
          </div>
          {/* Keyboard is rendered as a fixed overlay at bottom — see below */}
          </div>
        </div>
      </div>

      <main className="relative z-10 mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
        {/* ── Header ── */}
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.28em] text-purple-300">{uiText.researchAssistant}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold text-white">
              {query ? uiText.researching(query) : uiText.assistantHome}
            </h1>
            {!!query && !!pageSummaryText && (
              <button
                type="button"
                onClick={handlePageSummaryToggle}
                aria-pressed={pageSummaryPlaying}
                aria-label={getPageSummaryControlLabel(pageLanguage, pageSummaryPlaying)}
                title={getPageSummaryControlLabel(pageLanguage, pageSummaryPlaying)}
                className={`sp-hover-surface inline-flex h-10 w-10 items-center justify-center rounded-full border ${
                  pageSummaryPlaying
                    ? "border-cyan-300/55 bg-cyan-400/16 text-cyan-50 shadow-[0_12px_28px_rgba(34,211,238,0.16)]"
                    : "border-violet-300/22 bg-[linear-gradient(135deg,rgba(91,33,182,0.24),rgba(59,130,246,0.14))] text-violet-100 shadow-[0_12px_28px_rgba(91,33,182,0.14)]"
                } ${SWIFTUI_SOFT_PRESS_CLASS}`}
                style={SWIFTUI_TOUCH_BUTTON_STYLE}
              >
                {pageSummaryPlaying ? <Square size={15} /> : <Play size={15} className="translate-x-[1px]" />}
              </button>
            )}
          </div>
          {query && !loading && !error && (
            <p className="mt-2 text-sm text-gray-400">
              {uiText.sourcesFound(totalResults)}
            </p>
          )}
        </div>

        {/* ── Loading ── */}
        {loading && (
          <div className="rounded-3xl border border-white/[0.06] bg-white/[0.03] px-6 py-14 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-b-2 border-purple-500" />
            <p className="mt-4 text-sm text-gray-400">{uiText.loading}</p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 px-6 py-5 text-sm text-red-200">{error}</div>
        )}

        {!loading && !error && !query && (
          <div className="rounded-3xl border border-white/[0.06] bg-white/[0.03] px-6 py-14 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/25">
              <Sparkles size={28} className="text-white" />
            </div>
            <p className="text-lg font-semibold text-white">{uiText.welcomeTitle}</p>
            <p className="mt-2 text-sm text-gray-400">{uiText.welcomeDescription}</p>
          </div>
        )}

        {!loading && !error && query && totalResults === 0 && !hasAi && !aiLoading && (
          <div className="rounded-3xl border border-white/[0.06] bg-white/[0.03] px-6 py-14 text-center">
            <p className="text-lg font-semibold text-white">{uiText.noResultsTitle}</p>
            <p className="mt-2 text-sm text-gray-400">{uiText.noResultsDescription}</p>
          </div>
        )}

        {/* ── Two-column layout: AI Summary (left) + Categorical Results (right) ── */}
        {!loading && !error && query && (aiLoading || hasAi || totalResults > 0) && (
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start">

            {/* ═══ LEFT COLUMN — AI Summary (sticky) ═══ */}
            <div className="w-full shrink-0 lg:sticky lg:top-24 lg:w-[420px] lg:self-start">
              {/* AI Conversation */}
              {(aiLoading || hasAi) && (
                <section className="mb-6">
                  <div className="rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-500/[0.08] to-fuchsia-500/[0.04] p-5 shadow-lg shadow-violet-500/5">
                    {aiLoading ? (
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/25">
                          <Sparkles size={16} className="text-white" />
                        </div>
                        <div className="pt-2">
                          <div className="flex items-center gap-3">
                            <div className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />
                            <div className="h-2 w-2 animate-pulse rounded-full bg-violet-400 [animation-delay:0.2s]" />
                            <div className="h-2 w-2 animate-pulse rounded-full bg-violet-400 [animation-delay:0.4s]" />
                          </div>
                          <p className="mt-2 text-sm text-gray-400">{uiText.aiLoading}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/25">
                            <Sparkles size={16} className="text-white" />
                          </div>
                          <div className="min-w-0 flex-1">
                            {ai.greeting && <p className="text-sm font-medium text-violet-200">{ai.greeting}</p>}
                            {ai.answer && <p className="mt-2 text-[14px] leading-6 text-gray-200">{ai.answer}</p>}
                          </div>
                        </div>

                        {/* Next Steps */}
                        {ai.nextSteps.length > 0 && (
                          <div className="space-y-2 pt-2">
                            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">{uiText.exploreNext}</p>
                            <div className="flex flex-wrap gap-2">
                              {ai.nextSteps.map((step, i) => (
                                <button key={i} onClick={() => handleNextStep(step.query)}
                                  className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-left transition hover:border-violet-400/40 hover:bg-violet-500/10">
                                  <Compass size={12} className="shrink-0 text-violet-300" />
                                  <span className="text-xs font-medium text-white">{step.label}</span>
                                  <ArrowRight size={12} className="shrink-0 text-gray-500 transition group-hover:text-violet-300" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Entity Spotlight */}
              {entityProfile && (
                <section className="mb-6">
                  <div className="overflow-hidden rounded-[32px] border border-cyan-300/18 bg-[linear-gradient(155deg,rgba(8,20,40,0.96),rgba(11,24,48,0.9),rgba(21,18,49,0.86))] shadow-[0_22px_60px_rgba(8,15,30,0.34)]">
                    <div className="border-b border-white/8 px-5 py-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-400/12 text-cyan-200">
                            <Sparkles size={15} />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">Knowledge panel</p>
                            <p className="text-xs text-slate-400">{entityProfile.source}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {worldSearch.entityCategory && (
                            <span className="rounded-full border border-cyan-300/18 bg-cyan-400/[0.08] px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] text-cyan-100/85">
                              {translateSnippet(worldSearch.entityCategory)}
                            </span>
                          )}
                          <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] text-slate-300">
                            {translateSnippet(entityProfile.subtitle)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-5 p-5">
                      {(entityProfile.image || entityGalleryImages.length > 0) && (
                        <>
                          {entityProfile.image && entityGalleryImages.length > 0 ? (
                            <div className="grid gap-3 sm:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
                              {entityPrimaryLink ? (
                                <a
                                  href={entityPrimaryLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group relative overflow-hidden rounded-[28px] border border-white/10 bg-black/20"
                                >
                                  <img
                                    src={entityProfile.image}
                                    alt={entityProfile.name}
                                    className="h-72 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                                  />
                                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-4">
                                    <p className="text-xs font-medium text-cyan-100/90">Photos from trusted sources</p>
                                  </div>
                                </a>
                              ) : (
                                <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-black/20">
                                  <img
                                    src={entityProfile.image}
                                    alt={entityProfile.name}
                                    className="h-72 w-full object-cover"
                                  />
                                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-4">
                                    <p className="text-xs font-medium text-cyan-100/90">Photos from trusted sources</p>
                                  </div>
                                </div>
                              )}

                              <div className="grid grid-cols-2 gap-3">
                                {entityGalleryImages.map((item) => (
                                  <a
                                    key={item.id}
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group overflow-hidden rounded-[24px] border border-white/10 bg-black/20"
                                  >
                                    <img
                                      src={item.thumbnail || item.image}
                                      alt={item.title}
                                      className="h-32 w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                                    />
                                    <div className="p-2">
                                      <p className="line-clamp-1 text-[11px] font-medium text-white">{translateSnippet(item.title)}</p>
                                      <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-slate-400">{item.source}</p>
                                    </div>
                                  </a>
                                ))}
                              </div>
                            </div>
                          ) : entityProfile.image ? (
                            entityPrimaryLink ? (
                              <a
                                href={entityPrimaryLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group relative block overflow-hidden rounded-[28px] border border-white/10 bg-black/20"
                              >
                                <img
                                  src={entityProfile.image}
                                  alt={entityProfile.name}
                                  className="h-72 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-4">
                                  <p className="text-xs font-medium text-cyan-100/90">Photos from trusted sources</p>
                                </div>
                              </a>
                            ) : (
                              <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-black/20">
                                <img
                                  src={entityProfile.image}
                                  alt={entityProfile.name}
                                  className="h-72 w-full object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-4">
                                  <p className="text-xs font-medium text-cyan-100/90">Photos from trusted sources</p>
                                </div>
                              </div>
                            )
                          ) : (
                            <div className="grid grid-cols-2 gap-3">
                              {entityGalleryImages.map((item) => (
                                <a
                                  key={item.id}
                                  href={item.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group overflow-hidden rounded-[24px] border border-white/10 bg-black/20"
                                >
                                  <img
                                    src={item.thumbnail || item.image}
                                    alt={item.title}
                                    className="h-32 w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                                  />
                                  <div className="p-2">
                                    <p className="line-clamp-1 text-[11px] font-medium text-white">{translateSnippet(item.title)}</p>
                                    <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-slate-400">{item.source}</p>
                                  </div>
                                </a>
                              ))}
                            </div>
                          )}
                        </>
                      )}

                      <div>
                        <h3 className="text-3xl font-semibold tracking-tight text-white">{translateSnippet(entityProfile.name)}</h3>
                        <p className="mt-3 text-sm leading-6 text-slate-200">{translateSnippet(entityProfile.summary)}</p>
                      </div>

                      {entityHeroFacts.length > 0 && (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {entityHeroFacts.map((fact) => (
                            <div key={`${fact.label}-${fact.value}`} className="rounded-[24px] border border-white/8 bg-black/18 p-4">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">{translateSnippet(fact.label)}</p>
                              {fact.url ? (
                                <a href={fact.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-white hover:text-cyan-200">
                                  <span>{translateSnippet(fact.value)}</span>
                                  <ExternalLink size={11} />
                                </a>
                              ) : (
                                <p className="mt-2 text-sm font-medium text-white">{translateSnippet(fact.value)}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {entityProfiles.length > 0 && (
                        <div className="rounded-[28px] border border-white/8 bg-black/14 p-4">
                          <div className="flex items-center gap-2">
                            <UserRound size={14} className="text-cyan-200" />
                            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Official accounts and profiles</p>
                          </div>
                          <div className="mt-3 grid gap-2 sm:grid-cols-2">
                            {entityProfiles.map((profile) => (
                              <a
                                key={`${profile.label}-${profile.url}`}
                                href={profile.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3 transition hover:border-cyan-300/28 hover:bg-cyan-400/[0.08]"
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-white">{profile.label}</p>
                                    <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-slate-400">{profile.source}</p>
                                  </div>
                                  <ArrowRight size={14} className="shrink-0 text-slate-500 transition group-hover:text-cyan-200" />
                                </div>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid gap-4 xl:grid-cols-2">
                        {entityDetailFacts.length > 0 && (
                          <div className="rounded-[28px] border border-white/8 bg-black/14 p-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Overview</p>
                            <div className="mt-3 divide-y divide-white/8">
                              {entityDetailFacts.map((fact) => (
                                <div key={`${fact.label}-${fact.value}`} className="flex items-start justify-between gap-4 py-3">
                                  <p className="w-28 shrink-0 text-xs font-medium uppercase tracking-[0.14em] text-slate-400">{translateSnippet(fact.label)}</p>
                                  {fact.url ? (
                                    <a href={fact.url} target="_blank" rel="noopener noreferrer" className="text-right text-sm font-medium text-white hover:text-cyan-200">
                                      {translateSnippet(fact.value)}
                                    </a>
                                  ) : (
                                    <p className="text-right text-sm font-medium text-white">{translateSnippet(fact.value)}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {entityTimeline.length > 0 && (
                          <div className="rounded-[28px] border border-white/8 bg-black/14 p-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Career journey</p>
                            <div className="mt-4 space-y-3">
                              {entityTimeline.map((entry, index) => (
                                <div key={`${entry.label}-${entry.name}-${entry.start || index}`} className="relative pl-5">
                                  <span className="absolute left-0 top-2 h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.45)]" />
                                  {index < entityTimeline.length - 1 && (
                                    <span className="absolute left-[4px] top-5 h-[calc(100%-8px)] w-px bg-white/10" />
                                  )}
                                  <div className="rounded-2xl border border-white/8 bg-white/[0.04] px-3 py-3">
                                    <div className="flex items-start justify-between gap-3">
                                      <div className="min-w-0">
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">{translateSnippet(entry.label)}</p>
                                        {entry.url ? (
                                          <a href={entry.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-white hover:text-cyan-200">
                                            <span>{translateSnippet(entry.name)}</span>
                                            <ExternalLink size={11} />
                                          </a>
                                        ) : (
                                          <p className="mt-1 text-sm font-medium text-white">{translateSnippet(entry.name)}</p>
                                        )}
                                        <p className="mt-1 text-xs text-slate-400">{formatTimelineRange(entry)}</p>
                                      </div>
                                      {entry.current && (
                                        <span className="rounded-full border border-emerald-300/18 bg-emerald-400/10 px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-emerald-100">
                                          Current
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="grid gap-4 xl:grid-cols-2">
                        {entityProfile.relatedPeople.length > 0 && (
                          <div className="rounded-[28px] border border-white/8 bg-black/14 p-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">People connected</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {entityProfile.relatedPeople.map((person) => (
                                person.url ? (
                                  <a
                                    key={`${person.label}-${person.name}`}
                                    href={person.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200 transition hover:border-cyan-300/28 hover:bg-cyan-400/[0.08]"
                                  >
                                    <span className="text-slate-400">{translateSnippet(person.label)}:</span> {translateSnippet(person.name)}
                                  </a>
                                ) : (
                                  <span
                                    key={`${person.label}-${person.name}`}
                                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200"
                                  >
                                    <span className="text-slate-400">{translateSnippet(person.label)}:</span> {translateSnippet(person.name)}
                                  </span>
                                )
                              ))}
                            </div>
                          </div>
                        )}

                        {entitySuggestedSearches.length > 0 && (
                          <div className="rounded-[28px] border border-white/8 bg-black/14 p-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">People and topics to explore</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {entitySuggestedSearches.map((suggestion) => (
                                <button
                                  key={suggestion}
                                  type="button"
                                  onClick={() => handleNextStep(suggestion)}
                                  className="group inline-flex items-center gap-2 rounded-full border border-cyan-300/18 bg-cyan-400/[0.07] px-3 py-1.5 text-xs text-cyan-50 transition hover:border-cyan-200/35 hover:bg-cyan-400/[0.12]"
                                >
                                  <span>{translateSnippet(suggestion)}</span>
                                  <ArrowRight size={12} className="transition group-hover:translate-x-0.5" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {worldSearch.imageResults.length > 0 && (
                <section className="mb-6">
                  <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <Globe size={15} className="text-cyan-300" />
                      <h3 className="text-sm font-semibold text-white">Image gallery</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {worldSearch.imageResults.slice(0, 6).map((item) => (
                        <a
                          key={item.id}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group overflow-hidden rounded-2xl border border-white/8 bg-black/15"
                        >
                          <img
                            src={item.thumbnail || item.image}
                            alt={item.title}
                            className="h-28 w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                          />
                          <div className="p-2">
                            <p className="line-clamp-1 text-xs font-medium text-white">{translateSnippet(item.title)}</p>
                            <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-slate-400">{item.source}</p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {worldSearch.relatedQuestions.length > 0 && (
                <section className="mb-6">
                  <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <BrainCircuit size={15} className="text-violet-300" />
                      <h3 className="text-sm font-semibold text-white">People also ask</h3>
                    </div>
                    <div className="space-y-2">
                      {worldSearch.relatedQuestions.slice(0, 5).map((item) => (
                        <div key={`${item.source}-${item.question}`} className="rounded-xl border border-white/8 bg-black/15 p-3">
                          <p className="text-sm font-medium text-white">{translateSnippet(item.question)}</p>
                          {item.answer && (
                            <p className="mt-1 text-xs leading-5 text-slate-300">{translateSnippet(item.answer)}</p>
                          )}
                          {item.url && (
                            <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-violet-200 hover:text-violet-100">
                              <ExternalLink size={10} /> {item.source}
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* Quick Facts */}
              {worldSearch.researchAnswer?.abstract && (
                <section className="mb-6">
                  <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <BrainCircuit size={15} className="text-amber-300" />
                      <h3 className="text-sm font-semibold text-white">{uiText.quickFacts}</h3>
                    </div>
                    <div className="flex items-start gap-3">
                      {worldSearch.researchAnswer.image && (
                        <img
                          src={worldSearch.researchAnswer.image.startsWith("http") ? worldSearch.researchAnswer.image : `https://duckduckgo.com${worldSearch.researchAnswer.image}`}
                          alt={worldSearch.researchAnswer.heading}
                          className="h-16 w-16 shrink-0 rounded-xl object-cover"
                        />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-white">{translateSnippet(worldSearch.researchAnswer.heading)}</p>
                        <p className="mt-1 text-xs leading-5 text-gray-300">{translateSnippet(worldSearch.researchAnswer.abstract)}</p>
                        {worldSearch.researchAnswer.url && (
                          <a href={worldSearch.researchAnswer.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-amber-200 hover:text-amber-100">
                            <ExternalLink size={10} /> {uiText.readMoreOn(worldSearch.researchAnswer.source)}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Entity Category Badge */}
              {worldSearch.entityCategory && (
                <section className="mb-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                      {worldSearch.entityCategory}
                    </span>
                    {worldSearch.researchAnswer?.source && (
                      <span className="text-xs text-gray-500">via {worldSearch.researchAnswer.source}</span>
                    )}
                  </div>
                </section>
              )}

              {/* Web Sources — knowledge results with thumbnails & favicons */}
              {worldSearch.knowledgeResults.length > 0 && (
                <section className="mb-6">
                  <h3 className="mb-3 text-sm font-semibold text-white flex items-center gap-2">
                    <Globe size={14} className="text-indigo-300" />
                    Web Sources
                  </h3>
                  <div className="space-y-2">
                    {worldSearch.knowledgeResults.slice(0, 6).map((item, i) => (
                      <a
                        key={i}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition hover:border-indigo-400/30 hover:bg-white/[0.05]"
                      >
                        {/* Thumbnail or favicon */}
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-14 w-14 shrink-0 rounded-lg object-cover"
                            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                          />
                        ) : (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06]">
                            {item.favicon ? (
                              <img src={item.favicon} alt={item.source} className="h-5 w-5 rounded" />
                            ) : (
                              <Globe size={14} className="text-gray-400" />
                            )}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="line-clamp-1 text-sm font-medium text-white group-hover:text-indigo-200">{item.title}</p>
                            {item.favicon && item.image && (
                              <img src={item.favicon} alt={item.source} className="h-4 w-4 shrink-0 rounded mt-0.5" />
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-gray-400">{item.description}</p>
                          <span className="mt-1 inline-block text-[10px] uppercase tracking-widest text-indigo-300/60">{item.source}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Dictionary */}
              {worldSearch.dictionary && worldSearch.dictionary.meanings.length > 0 && (
                <section className="mb-6">
                  <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <BookOpen size={15} className="text-rose-300" />
                      <h3 className="text-sm font-semibold text-white">{uiText.definition}</h3>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-bold text-white">{worldSearch.dictionary.word}</span>
                      {worldSearch.dictionary.phonetic && <span className="text-xs text-gray-400">{worldSearch.dictionary.phonetic}</span>}
                    </div>
                    <div className="mt-2 space-y-2">
                      {worldSearch.dictionary.meanings.map((m, i) => (
                        <div key={i}>
                          <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-xs italic text-rose-200">{translateSnippet(m.partOfSpeech)}</span>
                          <ol className="mt-1 list-inside list-decimal space-y-0.5 text-xs leading-5 text-gray-300">
                            {m.definitions.slice(0, 3).map((d, j) => <li key={j}>{translateSnippet(d)}</li>)}
                          </ol>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* Quick web links */}
              {query && (
                <section className="mb-6">
                  <h3 className="mb-3 text-sm font-semibold text-white">{uiText.exploreFurther}</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: uiText.quickLinks.web, icon: Globe, href: `https://www.google.com/search?q=${encodeURIComponent(query)}` },
                      { label: uiText.quickLinks.news, icon: Globe, href: `https://news.google.com/search?q=${encodeURIComponent(query)}` },
                      { label: uiText.quickLinks.maps, icon: MapPinned, href: displayMapResults[0]?.openStreetMapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` },
                      { label: uiText.quickLinks.videos, icon: Play, href: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}` },
                    ].map((s) => (
                      <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2 text-xs transition hover:border-indigo-400/30 hover:bg-white/[0.05]">
                        <s.icon size={13} className="text-indigo-300" />
                        <span className="font-medium text-white">{s.label}</span>
                      </a>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* ═══ RIGHT COLUMN — Categorical Results (scrollable) ═══ */}
            <div className="min-w-0 flex-1 space-y-8">
              {/* Media Carousel (Top Picks) */}
              {worldSearch.mediaResults && worldSearch.mediaResults.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500/10 text-purple-400">
                      <Play className="h-4 w-4 fill-current" />
                    </div>
                    <h2 className="text-xl font-bold tracking-tight text-white">Top picks</h2>
                  </div>
                  
                  <div className="relative -mx-4 sm:mx-0">
                    <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 pt-2 sm:px-0 scrollbar-hide">
                      {worldSearch.mediaResults.map((media) => (
                        <a 
                          key={media.id} 
                          href={media.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="group relative flex w-[160px] shrink-0 snap-start flex-col gap-3 rounded-xl sm:w-[180px]"
                        >
                          <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-gray-900 shadow-xl transition duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-[1.02] group-hover:shadow-[0_20px_40px_-15px_rgba(168,85,247,0.4)]">
                            <img
                              src={media.image}
                              alt={media.title}
                              className="h-full w-full object-cover transition duration-300 group-hover:brightness-110"
                            />
                            {/* Glassmorphism gradient overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent opacity-80" />
                          </div>
                          
                          <div className="flex flex-col px-1">
                            <h3 className="line-clamp-1 text-sm font-semibold text-gray-100 transition group-hover:text-purple-300">
                              {media.title}
                            </h3>
                            <p className="line-clamp-1 text-xs text-gray-400">
                              {media.subtitle}
                            </p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                </section>
              )}
              <section className="rounded-3xl border border-cyan-300/12 bg-[linear-gradient(160deg,rgba(8,17,34,0.92),rgba(10,22,44,0.86),rgba(14,29,58,0.8))] p-5 shadow-[0_18px_45px_rgba(8,15,30,0.28)]">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200/75">Category Explorer</p>
                    <h2 className="mt-2 text-2xl font-semibold text-white">
                      Choose a direction for &quot;{query}&quot;
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      Pick a topic sector to re-run the search with a sharper global angle, or use the filters below to stay inside articles, places, videos, people, books, and community answers.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-cyan-300/15 bg-cyan-400/[0.05] px-4 py-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-cyan-200/70">Search map</p>
                    <p className="mt-2 text-lg font-semibold text-white">{sectionFilters.length - 1} live categories</p>
                    <p className="text-xs text-slate-300">{explorerResultCount} related results and paths</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {sectionFilters.map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => setActiveTopicFilter(section.id)}
                      className={`rounded-full border px-3.5 py-2 text-sm transition ${
                        activeTopicFilter === section.id
                          ? "border-cyan-300/45 bg-cyan-400/15 text-cyan-50 shadow-[0_10px_24px_rgba(34,211,238,0.14)]"
                          : "border-white/10 bg-white/[0.04] text-gray-200 hover:border-cyan-300/25 hover:bg-white/[0.07]"
                      } ${SWIFTUI_SOFT_PRESS_CLASS}`}
                      style={SWIFTUI_TOUCH_BUTTON_STYLE}
                    >
                      <span className="font-medium">{section.label}</span>
                      <span className="ml-2 rounded-full bg-black/20 px-2 py-0.5 text-[11px] text-gray-300">{section.count}</span>
                    </button>
                  ))}
                </div>

                {visibleTopicExplorerCards.length > 0 && (
                  <div className="mt-6 grid gap-3 lg:grid-cols-2">
                    {visibleTopicExplorerCards.map((card) => {
                      const isExpanded = expandedCategory === card.key;
                      const catResult = categoryResults[card.key];
                      const isLoading = catResult?.loading;
                      const results = catResult?.data;
                      const hasResults = results && (
                        results.knowledgeResults.length > 0
                        || results.researchAnswer
                        || results.qaResults.length > 0
                        || results.mapResults.length > 0
                        || results.imageResults.length > 0
                        || results.relatedQuestions.length > 0
                        || Boolean(results.entityProfile)
                      );

                      return (
                        <div key={card.key} className={`rounded-2xl border transition ${isExpanded ? "border-purple-400/30 bg-white/[0.06] col-span-full" : "border-white/10 bg-white/[0.04] hover:border-purple-300/25 hover:bg-white/[0.07]"}`}>
                          <button
                            type="button"
                            onClick={() => exploreCategoryInPlace(card.key, card.query)}
                            className={`group w-full p-4 text-left ${SWIFTUI_SOFT_PRESS_CLASS}`}
                            style={SWIFTUI_TOUCH_BUTTON_STYLE}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${isExpanded ? "bg-purple-400/20 text-purple-100" : "bg-purple-400/12 text-purple-200"}`}>
                                <card.icon size={17} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-3">
                                  <p className="text-sm font-semibold text-white">{card.label}</p>
                                  <ArrowRight size={14} className={`mt-0.5 shrink-0 transition ${isExpanded ? "rotate-90 text-purple-300" : "text-slate-500 group-hover:text-purple-200"}`} />
                                </div>
                                <p className="mt-1 text-xs leading-5 text-slate-300">{card.description}</p>
                              </div>
                            </div>
                          </button>

                          {isExpanded && (
                            <div className="border-t border-white/8 px-4 pb-4 pt-3">
                              {isLoading && (
                                <div className="flex items-center gap-2 py-4 text-sm text-slate-400">
                                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-purple-400/30 border-t-purple-400" />
                                  Fetching results&hellip;
                                </div>
                              )}

                              {!isLoading && !hasResults && (
                                <p className="py-3 text-sm text-slate-500">No additional results found for this category.</p>
                              )}

                              {!isLoading && hasResults && (
                                <div className="space-y-3">
                                  {results.researchAnswer && (
                                    <div className="rounded-xl border border-white/8 bg-black/20 p-3">
                                      <p className="text-sm font-semibold text-white">{results.researchAnswer.heading}</p>
                                      <p className="mt-1 text-xs leading-5 text-slate-300">{results.researchAnswer.abstract}</p>
                                      {results.researchAnswer.url && (
                                        <a href={results.researchAnswer.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-purple-300 hover:text-purple-200">
                                          Read more <ExternalLink size={11} />
                                        </a>
                                      )}
                                    </div>
                                  )}

                                  {results.knowledgeResults.length > 0 && (
                                    <div className="grid gap-2 sm:grid-cols-2">
                                      {results.knowledgeResults.slice(0, 6).map((item, i) => (
                                        <a
                                          key={`${card.key}-kr-${i}`}
                                          href={item.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="group/link rounded-xl border border-white/8 bg-black/15 p-3 transition hover:border-purple-300/20 hover:bg-white/[0.04]"
                                        >
                                          <p className="text-sm font-medium text-white group-hover/link:text-purple-200">{item.title}</p>
                                          <p className="mt-1 line-clamp-2 text-xs text-slate-400">{item.description}</p>
                                          <span className="mt-1.5 inline-block text-[10px] uppercase tracking-widest text-purple-300/60">{item.source}</span>
                                        </a>
                                      ))}
                                    </div>
                                  )}

                                  {results.imageResults.length > 0 && (
                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                      {results.imageResults.slice(0, 6).map((item, i) => (
                                        <a
                                          key={`${card.key}-img-${i}`}
                                          href={item.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="overflow-hidden rounded-xl border border-white/8 bg-black/15 transition hover:border-purple-300/20"
                                        >
                                          <img src={item.thumbnail || item.image} alt={item.title} className="h-24 w-full object-cover" />
                                          <div className="p-2">
                                            <p className="line-clamp-1 text-xs text-white">{item.title}</p>
                                          </div>
                                        </a>
                                      ))}
                                    </div>
                                  )}

                                  {results.relatedQuestions.length > 0 && (
                                    <div className="space-y-2">
                                      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Related questions</p>
                                      {results.relatedQuestions.slice(0, 3).map((item, i) => (
                                        <div key={`${card.key}-rq-${i}`} className="rounded-xl border border-white/8 bg-black/15 p-3">
                                          <p className="text-sm text-white">{item.question}</p>
                                          {item.answer && <p className="mt-1 text-xs text-slate-400">{item.answer}</p>}
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {results.qaResults.length > 0 && (
                                    <div className="space-y-2">
                                      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Community answers</p>
                                      {results.qaResults.slice(0, 3).map((qa, i) => (
                                        <a
                                          key={`${card.key}-qa-${i}`}
                                          href={qa.link}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="block rounded-xl border border-white/8 bg-black/15 p-3 transition hover:border-purple-300/20"
                                        >
                                          <p className="text-sm text-white">{qa.title}</p>
                                          <div className="mt-1 flex gap-2 text-[10px] text-slate-500">
                                            <span>{qa.answerCount} answers</span>
                                            <span>score {qa.score}</span>
                                          </div>
                                        </a>
                                      ))}
                                    </div>
                                  )}

                                  {results.mapResults.length > 0 && (
                                    <div className="space-y-2">
                                      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Places</p>
                                      {results.mapResults.slice(0, 3).map((place, i) => (
                                        <a
                                          key={`${card.key}-map-${i}`}
                                          href={place.googleMapsUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="flex items-start gap-2 rounded-xl border border-white/8 bg-black/15 p-3 transition hover:border-purple-300/20"
                                        >
                                          <MapPin size={14} className="mt-0.5 shrink-0 text-purple-300" />
                                          <div>
                                            <p className="text-sm text-white">{place.title}</p>
                                            <p className="text-xs text-slate-400">{place.subtitle}</p>
                                          </div>
                                        </a>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {(relatedTopicLinks.length > 0 || worldSearch.sources.length > 0) && (
                  <div className="mt-6 rounded-2xl border border-white/8 bg-black/10 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Related links</p>
                      {worldSearch.sources.slice(0, 5).map((source) => (
                        <span key={source} className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300">
                          {source}
                        </span>
                      ))}
                    </div>
                    {relatedTopicLinks.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {relatedTopicLinks.slice(0, 8).map((topic) => (
                          <a
                            key={`${topic.text}-${topic.url}`}
                            href={topic.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/18 bg-purple-400/[0.06] px-3 py-1.5 text-xs text-purple-100 transition hover:border-purple-200/35 hover:bg-purple-400/[0.12]"
                          >
                            <span>{translateSnippet(topic.text)}</span>
                            <ExternalLink size={11} />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>

              {showTopicSection("articles") && worldSearch.researchAnswer && (
                <section className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Featured explainer</p>
                  {worldSearch.researchAnswer.url ? (
                    <a
                      href={worldSearch.researchAnswer.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-3xl border border-amber-400/18 bg-[linear-gradient(150deg,rgba(120,53,15,0.22),rgba(30,41,59,0.42))] p-5 transition hover:border-amber-300/30 hover:bg-[linear-gradient(150deg,rgba(120,53,15,0.28),rgba(30,41,59,0.48))]"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row">
                        {worldSearch.researchAnswer.image && (
                          <img
                            src={worldSearch.researchAnswer.image.startsWith("http") ? worldSearch.researchAnswer.image : `https://duckduckgo.com${worldSearch.researchAnswer.image}`}
                            alt={worldSearch.researchAnswer.heading}
                            className="h-28 w-full rounded-2xl object-cover sm:w-40"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <BrainCircuit size={15} className="text-amber-300" />
                            <span className="rounded-full bg-amber-400/10 px-2 py-1 text-[11px] text-amber-100">
                              {worldSearch.researchAnswer.source}
                            </span>
                          </div>
                          <h2 className="mt-3 text-xl font-semibold text-white">{translateSnippet(worldSearch.researchAnswer.heading)}</h2>
                          <p className="mt-2 text-sm leading-6 text-slate-200">{translateSnippet(worldSearch.researchAnswer.abstract)}</p>
                          <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-amber-100">
                            <ExternalLink size={12} /> {uiText.readMoreOn(worldSearch.researchAnswer.source)}
                          </div>
                        </div>
                      </div>
                    </a>
                  ) : (
                    <div className="rounded-3xl border border-amber-400/18 bg-[linear-gradient(150deg,rgba(120,53,15,0.22),rgba(30,41,59,0.42))] p-5">
                      <div className="flex flex-col gap-4 sm:flex-row">
                        {worldSearch.researchAnswer.image && (
                          <img
                            src={worldSearch.researchAnswer.image.startsWith("http") ? worldSearch.researchAnswer.image : `https://duckduckgo.com${worldSearch.researchAnswer.image}`}
                            alt={worldSearch.researchAnswer.heading}
                            className="h-28 w-full rounded-2xl object-cover sm:w-40"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <BrainCircuit size={15} className="text-amber-300" />
                            <span className="rounded-full bg-amber-400/10 px-2 py-1 text-[11px] text-amber-100">
                              {worldSearch.researchAnswer.source}
                            </span>
                          </div>
                          <h2 className="mt-3 text-xl font-semibold text-white">{translateSnippet(worldSearch.researchAnswer.heading)}</h2>
                          <p className="mt-2 text-sm leading-6 text-slate-200">{translateSnippet(worldSearch.researchAnswer.abstract)}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* AI-curated Resources */}
              {showTopicSection("articles") && hasAi && ai.resourceBriefs.length > 0 && (
                <section className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">{uiText.resourcesPicked}</p>
                  {ai.resourceBriefs.map((res, i) => (
                    <a key={i} href={res.url} target="_blank" rel="noopener noreferrer"
                      className="block rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 transition hover:border-violet-400/30 hover:bg-white/[0.06]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-white">{res.title}</p>
                          <p className="mt-1 text-sm leading-6 text-violet-200/80">{res.why}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-violet-500/10 px-2.5 py-1 text-xs text-violet-200">
                          {getResourceTypeLabel(res.type, pageLanguage)}
                        </span>
                      </div>
                      <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-gray-400">
                        <ExternalLink size={11} /> {uiText.open}
                      </div>
                    </a>
                  ))}
                </section>
              )}

              {/* Video Suggestions */}
              {showTopicSection("videos") && hasAi && ai.videoSuggestions.length > 0 && (
                <section className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">{uiText.videosToWatch}</p>
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {ai.videoSuggestions.map((vid, i) => (
                      <a key={i} href={`https://www.youtube.com/results?search_query=${encodeURIComponent(vid.youtubeQuery)}`}
                        target="_blank" rel="noopener noreferrer"
                        className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 transition hover:border-red-400/30 hover:bg-white/[0.06]">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-300">
                            <Play size={16} />
                          </div>
                          <p className="text-sm font-semibold text-white">{vid.title}</p>
                        </div>
                        <p className="mt-2 text-xs leading-5 text-gray-400">{vid.why}</p>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Direct Link (top result when query matches a website) */}
              {showTopicSection("articles") && worldSearch.knowledgeResults.some((r) => r.source === "Direct Link") && (
                <section className="space-y-3">
                  {worldSearch.knowledgeResults.filter((r) => r.source === "Direct Link").map((r) => (
                    <a key={`direct-${r.url}`} href={r.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-4 rounded-2xl border border-purple-400/25 bg-purple-500/[0.08] p-5 transition hover:border-purple-300/40 hover:bg-purple-500/[0.12]">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-400/15">
                        <Globe size={22} className="text-purple-200" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-base font-semibold text-white">{translateSnippet(r.title)}</p>
                        <p className="mt-0.5 text-sm text-gray-300">{translateSnippet(r.description)}</p>
                        <p className="mt-1 text-xs text-purple-300/70">{r.url}</p>
                      </div>
                      <ExternalLink size={18} className="shrink-0 text-purple-300" />
                    </a>
                  ))}
                </section>
              )}

              {/* World Knowledge */}
              {showTopicSection("articles") && worldSearch.knowledgeResults.filter((r) => r.source !== "Direct Link").length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-lg font-semibold text-white">{uiText.worldKnowledge}</h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {worldSearch.knowledgeResults.filter((r) => r.source !== "Direct Link").map((r) => (
                      <a key={`${r.source}-${r.url}`} href={r.url} target="_blank" rel="noopener noreferrer"
                        className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 transition hover:border-indigo-400/30 hover:bg-white/[0.05]">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-white">{translateSnippet(r.title)}</p>
                            <p className="mt-1 text-sm leading-6 text-gray-300">{translateSnippet(r.description) || uiText.exploreTopic}</p>
                          </div>
                          <span className="shrink-0 rounded-full bg-indigo-500/10 px-2 py-0.5 text-xs text-indigo-200">{r.source}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {showTopicSection("articles") && relatedTopicLinks.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-lg font-semibold text-white">Related topic links</h2>
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {relatedTopicLinks.map((topic) => (
                      <a
                        key={`${topic.text}-${topic.url}`}
                        href={topic.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 transition hover:border-cyan-300/30 hover:bg-white/[0.05]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold text-white">{translateSnippet(topic.text)}</p>
                          <ExternalLink size={13} className="shrink-0 text-cyan-200" />
                        </div>
                        <p className="mt-2 text-xs leading-5 text-gray-400">Open a related article, explainer, or source connection for this topic.</p>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Q&A */}
              {showTopicSection("community") && worldSearch.qaResults.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Code2 size={16} className="text-orange-300" />
                    <h2 className="text-lg font-semibold text-white">{uiText.communityQa}</h2>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {worldSearch.qaResults.map((qa, index) => (
                      <a key={`${qa.link}-${index}`} href={qa.link} target="_blank" rel="noopener noreferrer"
                        className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 transition hover:border-orange-400/30 hover:bg-white/[0.05]">
                        <p className="text-sm font-semibold text-white">{translateSnippet(qa.title)}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                          <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-orange-200">{uiText.votes(qa.score)}</span>
                          <span>{uiText.answers(qa.answerCount)}</span>
                        </div>
                        {qa.tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {qa.tags.map((t) => <span key={t} className="rounded border border-white/10 px-1.5 py-0.5 text-xs text-gray-400">{t}</span>)}
                          </div>
                        )}
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Maps */}
              {showTopicSection("places") && displayMapResults.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-lg font-semibold text-white">{uiText.places}</h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {displayMapResults.map((r) => (
                      <div key={`${r.title}-${r.latitude}-${r.longitude}`} className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">
                        <p className="font-semibold text-white">{r.title}</p>
                        <p className="mt-1 text-xs text-gray-400">{r.subtitle}</p>
                        <div className="mt-3 flex gap-2">
                          <a href={r.openStreetMapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/20">
                            <MapPinned size={13} /> {uiText.map}
                          </a>
                          <a href={r.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 py-1.5 text-xs text-white hover:bg-white/[0.1]">
                            <Navigation size={13} /> {uiText.directions}
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Posts */}
              {showTopicSection("posts") && posts.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-lg font-semibold text-white">{uiText.posts}</h2>
                  <div className="grid gap-3">
                    {posts.map((item) => {
                      const post = item.Post;
                      const authorName = post.owner.display_name || post.owner.email.split("@")[0];
                      return (
                        <Link key={post.id} href={`/dashboard?post=${post.id}`}
                          className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 transition hover:border-purple-400/30 hover:bg-white/[0.05]">
                          <p className="font-semibold text-white">{translateSnippet(post.title) || uiText.untitledPost}</p>
                          <p className="mt-1 line-clamp-2 text-sm text-gray-300">{translateSnippet(post.content)}</p>
                          <div className="mt-2 flex items-center gap-3 text-xs text-gray-400">
                            <span>{uiText.by(authorName)}</span>
                            <span className="rounded-full bg-purple-500/10 px-2 py-0.5 text-purple-200">{uiText.votes(item.votes)}</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Books */}
              {showTopicSection("books") && books.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-lg font-semibold text-white">{uiText.books}</h2>
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {books.map((book) => (
                      <Link key={book.id} href={`/dashboard/books/detail/${book.id}`}
                        className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 transition hover:border-blue-400/30 hover:bg-white/[0.05]">
                        <p className="font-semibold text-white">{translateSnippet(book.title)}</p>
                        <p className="text-sm text-gray-400">{book.author}</p>
                        {book.description && <p className="mt-2 line-clamp-2 text-sm text-gray-300">{translateSnippet(book.description)}</p>}
                        <div className="mt-3 flex items-center justify-between text-xs">
                          <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-blue-200">{formatSectorLabel(book.sector)}</span>
                          <span className="font-semibold text-white">${(book.price_cents / 100).toFixed(2)}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* People */}
              {showTopicSection("people") && users.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-lg font-semibold text-white">{uiText.people}</h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {users.map((person) => {
                      const name = person.display_name || person.email.split("@")[0];
                      const avatarSrc = person.avatar_url ? `${API_BASE}${person.avatar_url}` : null;
                      return (
                        <Link key={person.id} href={`/profile/${person.id}`}
                          className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 transition hover:border-cyan-400/30 hover:bg-white/[0.05]">
                          <div className="flex items-start gap-3">
                            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-sm font-bold text-white">
                              {avatarSrc ? <img src={avatarSrc} alt={name} className="h-full w-full object-contain" /> : name[0]?.toUpperCase() || <UserRound size={16} />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-semibold text-white">{name}</p>
                              <p className="truncate text-xs text-gray-400">{person.email}</p>
                              {person.headline && <p className="mt-1 text-sm text-gray-300">{translateSnippet(person.headline)}</p>}
                              {person.location && (
                                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-400">
                                  <MapPin size={11} /> <span className="truncate">{person.location}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ── Fixed Virtual Keyboard Overlay (bottom of screen, all devices) ── */}
      {false && showLanguageKeyboard && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
            onClick={() => setKeyboardPromptVisible(false)}
          />
          {/* Keyboard panel */}
          <div className="fixed inset-x-0 bottom-0 z-[70] max-h-[60vh] overflow-y-auto rounded-t-3xl border-t border-violet-400/20 bg-[linear-gradient(160deg,rgba(14,20,40,0.98),rgba(18,24,50,0.96),rgba(57,25,107,0.6))] px-3 pb-[env(safe-area-inset-bottom,8px)] pt-4 shadow-[0_-18px_50px_rgba(0,0,0,0.4)] backdrop-blur-2xl sm:px-5">
            {/* Live preview of typed text */}
            <div className="mb-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5">
              <span className="min-w-0 flex-1 truncate text-base text-white" dir="auto">
                {searchInput || <span className="text-gray-500">{uiText.searchPlaceholder}</span>}
              </span>
              <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-violet-300">
                {LANGUAGE_NATIVE_LABELS[selectedLanguage] || selectedLanguage.toUpperCase()}
              </span>
            </div>

            {/* Action buttons */}
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
              {voiceInputSupported && (
                <button
                  type="button"
                  onClick={handleVoiceInputToggle}
                  aria-pressed={voiceInputActive}
                  className={`rounded-full border px-4 py-2 text-xs font-medium ${
                    voiceInputActive ? SWIFTUI_PRESS_CLASS : SWIFTUI_SOFT_PRESS_CLASS
                  } ${
                    voiceInputActive
                      ? "border-cyan-300/45 bg-cyan-400/15 text-cyan-100 shadow-[0_10px_24px_rgba(34,211,238,0.14)]"
                      : "border-white/10 bg-white/[0.06] text-white hover:bg-white/[0.09]"
                  }`}
                  title={getVoiceListeningPrompt(activeSearchLanguage)}
                  style={SWIFTUI_TOUCH_BUTTON_STYLE}
                >
                  <span className="inline-flex items-center gap-2">
                    <Mic size={14} />
                    <span>{getVoiceInputLabel(pageLanguage, voiceInputActive)}</span>
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleInsertKeyboardText(" ")}
                className={`rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.09] ${SWIFTUI_SOFT_PRESS_CLASS}`}
                style={SWIFTUI_TOUCH_BUTTON_STYLE}
              >
                {getKeyboardActionLabel(pageLanguage, "space")}
              </button>
              <button
                type="button"
                onClick={handleKeyboardBackspace}
                className={`rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.09] ${SWIFTUI_SOFT_PRESS_CLASS}`}
                style={SWIFTUI_TOUCH_BUTTON_STYLE}
              >
                {getKeyboardActionLabel(pageLanguage, "backspace")}
              </button>
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className={`rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.09] ${SWIFTUI_SOFT_PRESS_CLASS}`}
                style={SWIFTUI_TOUCH_BUTTON_STYLE}
              >
                {getKeyboardActionLabel(pageLanguage, "clear")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setKeyboardPromptVisible(false);
                  executeSearch(searchInput);
                }}
                className={`rounded-full border border-violet-300/30 bg-violet-500/20 px-5 py-2 text-xs font-semibold text-violet-100 hover:bg-violet-500/25 ${SWIFTUI_SOFT_PRESS_CLASS}`}
                style={SWIFTUI_TOUCH_BUTTON_STYLE}
              >
                {getKeyboardActionLabel(pageLanguage, "search")}
              </button>
              <button
                type="button"
                onClick={() => setKeyboardPromptVisible(false)}
                className={`rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.09] ${SWIFTUI_SOFT_PRESS_CLASS}`}
                style={SWIFTUI_TOUCH_BUTTON_STYLE}
              >
                {getKeyboardActionLabel(pageLanguage, "close")}
              </button>
            </div>

            {/* Character keys */}
            <div className="space-y-1.5 sm:space-y-2">
              {activeKeyboardLayout.map((row, rowIndex) => (
                <div key={`${selectedLanguage}-row-${rowIndex}`} className="flex flex-wrap justify-center gap-1 sm:gap-2">
                  {row.map((key) => {
                    const display = typeof key === "string" ? key : key.display;
                    const insert = typeof key === "string" ? key : key.insert;
                    const isMatra = typeof key !== "string";
                    return (
                      <button
                        key={`${selectedLanguage}-${rowIndex}-${display}`}
                        type="button"
                        onClick={() => handleInsertKeyboardText(insert)}
                        className={`min-w-[36px] rounded-xl border px-2.5 py-2.5 text-lg sm:min-w-[44px] sm:px-3 sm:py-3 sm:text-xl ${SWIFTUI_KEY_PRESS_CLASS} ${
                          isMatra
                            ? "border-cyan-400/15 bg-cyan-500/[0.06] text-cyan-100 hover:border-cyan-300/30 hover:bg-cyan-500/[0.12]"
                            : "border-white/10 bg-white/[0.06] text-white hover:border-violet-300/30 hover:bg-white/[0.1]"
                        }`}
                        style={SWIFTUI_TOUCH_BUTTON_STYLE}
                      >
                        {display}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function DashboardSearchPage() {
  return (
    <Suspense fallback={null}>
      <DashboardSearchPageContent />
    </Suspense>
  );
}
