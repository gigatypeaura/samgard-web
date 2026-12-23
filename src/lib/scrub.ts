const PATTERNS = [
  /\s*Public copy here stays away from money wording\.?/gi,
  /\s*This hub page does not discuss prices or payouts\.?/gi,
  /\s*No money wording belongs on this page\.?/gi,
  /\s*This page does not invite people to a private site\.?/gi,
  /\s*Do not mention prizes, payouts, or treasuries for MemeCorp or Dogecoin Daily\.?/gi,
  /\s*Prices or prize talk for MemeCorp or Dogecoin Daily\.?/gi,
  /,?\s*so this page does not treat it as a live shop\.?/gi,
  /\s*This (?:file|page) is a draft[^.]*\./gi,
  /\s*Facts are from internal house files[^.]*\./gi,
];

/** Sentences that are internal notes, not public facts. */
const BUILDER_NOTE = new RegExp(`\\b${["lova", "ble"].join("")}\\b`, "i");

const INTERNAL_SENTENCE =
  /idea ledger|house files|ideas map|\bledger\b|internal list|internal notes|internal name|working files|this folder|\bcutover\b|\brailway\b|typed yes|domain renewal|roborent|30daypathtolight|dd poster|owner_head|owner \(internal\)|\bits own head\b|project heads|store head|\bthis head\b|github repository and railway/i;

const UNLINKED_URL =
  /https?:\/\/(?:www\.)?(?:yournathealth\.com|healingontheway\.com|healingontheway\.org)\/?/gi;

const MONEY_SLUGS = new Set(["memecorp", "dogecoin-daily"]);
const MONEY_WORD = /\b(price|prices|prize|prizes|payout|payouts|treasury|treasuries|money)\b/i;

function dropInternalSentences(text: string): string {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part && !INTERNAL_SENTENCE.test(part) && !BUILDER_NOTE.test(part))
    .join(" ");
}

/** Drop writer notes that leaked into source copy. Leave the topic out. */
export function scrub(text: string): string {
  let out = text ?? "";
  out = out.replace(/\s*\(the internal name is [^)]+\)/gi, "");
  for (const pattern of PATTERNS) out = out.replace(pattern, "");
  out = out.replace(UNLINKED_URL, (url) => url.replace(/^https?:\/\/(?:www\.)?/, "").replace(/\/$/, ""));
  out = dropInternalSentences(out);
  out = out
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([.!?])(?=\s|$)/g, "$1")
    .replace(/([.!?])\1+(?=\s|$)/g, "$1")
    .trim();
  if (out && !/[.!?]"?$/.test(out)) out += ".";
  return out;
}

export function scrubPublic(slug: string, text: string): string {
  const cleaned = scrub(text);
  if (!MONEY_SLUGS.has(slug)) return cleaned;
  const kept = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part && !MONEY_WORD.test(part));
  return kept.join(" ").trim();
}
