// Multilingual tokenizer: splits text into word tokens across scripts
// (Latin, Devanagari, other Indic scripts, Arabic/Urdu), with stopword
// lists for English and Hindi used by the BM25 index.

const WORD_RE = /[\p{L}\p{N}]+/gu;

/** Lowercase + extract word tokens across all Unicode scripts. */
export function tokenize(text: string): string[] {
  if (!text) return [];
  const tokens: string[] = [];
  const lower = text.toLowerCase();
  for (const m of lower.matchAll(WORD_RE)) {
    tokens.push(m[0]);
  }
  return tokens;
}

const EN_STOPWORDS = new Set(
  (
    "a an and are as at be been being but by can could did do does for from had has have he her here his how i if in into is it its just like may me more most my no not of on one only or other our out over said she so some such than that the their them then there these they this those through to under up use used using very was we well were what when which who why will with would you your about after also because between each even first into much new now off often own people see should still than think two way"
  ).split(/\s+/)
);

const HI_STOPWORDS = new Set(
  (
    "का कि की के को है हैं था थी थे में और से पर यह वह एक इस उस जो तो ही भी ने लिए कर करने किया गया नहीं होता होती होते अगर जब तक वाले लोग मुझे आप हम तुम कुछ सब अपने इसके उसके द्वारा बाद पहले अधिक बहुत कोई या एवं उनका उनकी मैं तुम मेरा आपका हमारा"
  ).split(/\s+/)
);

export function isStopword(token: string): boolean {
  return EN_STOPWORDS.has(token) || HI_STOPWORDS.has(token);
}

const DEVANAGARI_RE = /[\u0900-\u097F]/g;
const INDIC_SCRIPTS: { re: RegExp; code: string }[] = [
  { re: /[\u0900-\u097F]/g, code: "hi" },
  { re: /[\u0980-\u09FF]/g, code: "bn" },
  { re: /[\u0A80-\u0AFF]/g, code: "gu" },
  { re: /[\u0B00-\u0B7F]/g, code: "or" },
  { re: /[\u0B80-\u0BFF]/g, code: "ta" },
  { re: /[\u0C00-\u0C7F]/g, code: "te" },
  { re: /[\u0D00-\u0D7F]/g, code: "ml" },
  { re: /[\u0C80-\u0CFF]/g, code: "kn" },
  { re: /[\u0D80-\u0DFF]/g, code: "si" },
  { re: /[\u0600-\u06FF]/g, code: "ur" },
  { re: /[\u2000-\u206F]/g, code: "en" },
];

/** Detect the dominant script of a piece of text. */
export function detectLanguage(text: string): "hi" | "en" | string {
  if (!text) return "en";
  const letters = (text.match(/[\p{L}]/gu) || []).length || 1;
  const devanagari = (text.match(DEVANAGARI_RE) || []).length;
  if (devanagari / letters > 0.15) return "hi";
  for (const { re, code } of INDIC_SCRIPTS.slice(1)) {
    const count = (text.match(re) || []).length;
    if (count / letters > 0.15) return code;
  }
  return "en";
}

export function languageName(code: string): string {
  const names: Record<string, string> = {
    en: "English",
    hi: "Hindi",
    bn: "Bengali",
    gu: "Gujarati",
    or: "Odia",
    ta: "Tamil",
    te: "Telugu",
    ml: "Malayalam",
    kn: "Kannada",
    ur: "Urdu",
    auto: "Auto-detect",
  };
  return names[code] ?? code;
}
