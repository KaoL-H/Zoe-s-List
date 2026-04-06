/**
 * Shared cuisine / area rules for Zoe's List (used by app.js and build.mjs).
 * Cuisines and areas are fixed taxonomies; classification is heuristic from title + Maps URL.
 */

export const CAT_ORDER = [
  "Bakery",
  "Café",
  "Bar",
  "Chinese",
  "Italian",
  "Korean",
  "Japanese",
  "Thai",
  "Malay",
  "Filipino",
  "Street Food",
  "Pizza",
  "Fine Dining",
  "Other",
];

export const AREA_ORDER = [
  "Auckland",
  "North Island",
  "South Island",
  "Melbourne",
  "Sydney",
  "Hokkaido",
  "Singapore",
];

const CUISINE_RULES = [
  ["yamanaka", "Bakery"],
  ["mibo", "Bakery"],
  ["kookoo", "Korean"],
  ["baker bleu", "Bakery"],
  ["benedict's", "Café"],
  ["best chef", "Chinese"],
  ["bodega", "Café"],
  ["duo", "Café"],
  ["gloria", "Bakery"],
  ["lusen", "Street Food"],
  ["bagel", "Bakery"],
  ["la spiaggia", "Italian"],
  ["kingston noodles", "Chinese"],
  ["manoah", "Japanese"],
  ["noodle", "Chinese"],
  ["pasta", "Italian"],
  ["pizza", "Pizza"],
  ["israeli street food", "Street Food"],
  ["street food", "Street Food"],
  ["hawker", "Street Food"],
  ["food centre", "Street Food"],
  ["food center", "Street Food"],
  ["food court", "Street Food"],
  ["cooked food", "Street Food"],
  ["maxwell", "Street Food"],
  ["newton circus", "Street Food"],
  ["people's park", "Street Food"],
  ["chinatown complex", "Street Food"],
  ["tekka market", "Street Food"],
  ["lau pa sat", "Street Food"],
  ["old airport road", "Street Food"],
  ["oyster omelette", "Street Food"],
  ["char kway", "Street Food"],
  ["fried kway", "Street Food"],
  ["pizzeria", "Pizza"],
  ["boulangerie", "Bakery"],
  ["patisserie", "Bakery"],
  ["croissanterie", "Bakery"],
  ["panetteria", "Bakery"],
  ["bakery", "Bakery"],
  ["bakehouse", "Bakery"],
  ["all you knead", "Bakery"],
  ["fine dining", "Fine Dining"],
  ["degustation", "Fine Dining"],
  ["tasting menu", "Fine Dining"],
  ["steakhouse", "Fine Dining"],
  ["steak house", "Fine Dining"],
  ["chophouse", "Fine Dining"],
  ["jervois steak", "Fine Dining"],
  ["pasture", "Fine Dining"],
  ["sidart", "Fine Dining"],
  ["ibid", "Fine Dining"],
  ["mr. morris", "Fine Dining"],
  ["mr morris", "Fine Dining"],
  ["natural wine", "Bar"],
  ["ooh-fa", "Korean"],
  ["korean", "Korean"],
  ["bibimbap", "Korean"],
  ["bulgogi", "Korean"],
  ["kimchi", "Korean"],
  ["geummoon", "Korean"],
  ["thai", "Thai"],
  ["khao soi", "Thai"],
  ["filipino", "Filipino"],
  ["philippine", "Filipino"],
  ["sisig", "Filipino"],
  ["adobo", "Filipino"],
  ["jollibee", "Filipino"],
  ["malay", "Malay"],
  ["malaysian", "Malay"],
  ["nasi lemak", "Malay"],
  ["rendang", "Malay"],
  ["peranakan", "Malay"],
  ["laksa", "Malay"],
  ["soup curry", "Japanese"],
  ["ramen", "Japanese"],
  ["sushi", "Japanese"],
  ["sashimi", "Japanese"],
  ["yakitori", "Japanese"],
  ["izakaya", "Japanese"],
  ["tonkatsu", "Japanese"],
  ["teppan", "Japanese"],
  ["teppanyaki", "Japanese"],
  ["yakiniku", "Japanese"],
  ["udon", "Japanese"],
  ["soba", "Japanese"],
  ["tempura", "Japanese"],
  ["donburi", "Japanese"],
  ["kaiseki", "Japanese"],
  ["unagi", "Japanese"],
  ["japanese", "Japanese"],
  ["omakase", "Japanese"],
  ["tendon", "Japanese"],
  ["bento", "Japanese"],
  ["onigiri", "Japanese"],
  ["teishoku", "Japanese"],
  ["toriton", "Japanese"],
  ["anzu", "Japanese"],
  ["japacheese", "Japanese"],
  ["dumpling", "Chinese"],
  ["dim sum", "Chinese"],
  ["cantonese", "Chinese"],
  ["sichuan", "Chinese"],
  ["chinese", "Chinese"],
  ["claypot", "Chinese"],
  ["hot pot", "Chinese"],
  ["hainanese", "Chinese"],
  ["bak kut teh", "Chinese"],
  ["frog porridge", "Chinese"],
  ["wonton", "Chinese"],
  ["yong tau foo", "Chinese"],
  ["congee", "Chinese"],
  ["厨匠", "Chinese"],
  ["知粥坊", "Chinese"],
  ["italian", "Italian"],
  ["bologna", "Italian"],
  ["trattoria", "Italian"],
  ["osteria", "Italian"],
  ["risotto", "Italian"],
  ["gnocchi", "Italian"],
  ["bivacco", "Italian"],
  ["gelato", "Café"],
  ["gelateria", "Café"],
  ["cocktail", "Bar"],
  ["taproom", "Bar"],
  ["wine bar", "Bar"],
  ["gastropub", "Bar"],
  ["liquor", "Bar"],
  ["brewery", "Bar"],
  [" tavern", "Bar"],
  [" pub", "Bar"],
  ["coffee", "Café"],
  ["espresso", "Café"],
  ["roaster", "Café"],
  ["roastery", "Café"],
  ["brunch", "Café"],
  ["breakfast", "Café"],
  ["café", "Café"],
  ["cafe", "Café"],
  ["diner", "Café"],
  ["picasso cafe", "Café"],
  ["mug 'n' bowl", "Café"],
  ["honey sundays", "Café"],
  ["handpicked coffee", "Café"],
  ["ehana coffee", "Café"],
  ["shiro factory", "Café"],
  ["d:matcha", "Café"],
  ["factory shop and cafe", "Café"],
];

const AREA_KEYWORDS = [
  ["melbourne", "Melbourne"],
  ["fitzroy", "Melbourne"],
  ["carlton", "Melbourne"],
  ["brunswick", "Melbourne"],
  ["hawthorn", "Melbourne"],
  ["surry hills", "Sydney"],
  ["sydney", "Sydney"],
  ["marrickville", "Sydney"],
  ["newtown", "Sydney"],
  ["bondi", "Sydney"],
  ["ultimo", "Sydney"],
  ["singapore", "Singapore"],
  ["chinatown", "Singapore"],
  ["orchard", "Singapore"],
  ["jewel singapore", "Singapore"],
  ["christchurch", "South Island"],
  ["queenstown", "South Island"],
  ["wanaka", "South Island"],
  ["dunedin", "South Island"],
  ["invercargill", "South Island"],
  ["nelson", "South Island"],
  ["kaikoura", "South Island"],
  ["hokitika", "South Island"],
  ["arrowtown", "South Island"],
  ["fairlie", "South Island"],
  ["flockhill", "South Island"],
  ["sugarloaf", "South Island"],
  ["remuera", "Auckland"],
  ["devonport", "Auckland"],
  ["mt albert", "Auckland"],
  ["new lynn", "Auckland"],
  ["avondale", "Auckland"],
  ["ti rakau", "Auckland"],
  ["epsom", "Auckland"],
  ["north shore", "Auckland"],
  ["auckland", "Auckland"],
  ["wellington", "North Island"],
  ["hamilton", "North Island"],
  ["tauranga", "North Island"],
  ["raglan", "North Island"],
  ["new plymouth", "North Island"],
  ["rotorua", "North Island"],
  ["napier", "North Island"],
  ["gisborne", "North Island"],
  ["palmerston north", "North Island"],
  ["matakana", "North Island"],
  ["cambridge", "North Island"],
  ["taupo", "North Island"],
  ["sapporo", "Hokkaido"],
  ["otaru", "Hokkaido"],
  ["asahikawa", "Hokkaido"],
  ["biei", "Hokkaido"],
  ["furano", "Hokkaido"],
  ["jozankei", "Hokkaido"],
  ["hokkaido jingu", "Hokkaido"],
  ["shirogane", "Hokkaido"],
  ["maruyama", "Hokkaido"],
  ["kita 8", "Hokkaido"],
  ["ningle terrace", "Hokkaido"],
  ["shiroi koibito", "Hokkaido"],
  ["arte piazza", "Hokkaido"],
];

export function parseCSV(text) {
  const rows = [];
  let i = 0;
  let field = "";
  const row = [];
  let inQ = false;

  const pushField = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    if (row.some((x) => x !== "")) rows.push([...row]);
    row.length = 0;
  };

  while (i < text.length) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQ = false;
        i++;
        continue;
      }
      field += c;
      i++;
      continue;
    }
    if (c === '"') {
      inQ = true;
      i++;
      continue;
    }
    if (c === ",") {
      pushField();
      i++;
      continue;
    }
    if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      pushField();
      pushRow();
      i++;
      continue;
    }
    field += c;
    i++;
  }
  pushField();
  if (row.length) pushRow();
  return rows;
}

export function mapCuisine(title) {
  const t = title.toLowerCase();
  const trimmed = title.trim();
  if (/^navi$/i.test(trimmed)) return "Fine Dining";
  for (const [needle, label] of CUISINE_RULES) {
    if (t.includes(needle)) return label;
  }
  if (/\bbar\b/i.test(title) && !/\bbarber/i.test(t)) return "Bar";
  if (/\bwine\b/i.test(t) && !/swine/i.test(t)) return "Bar";
  return "Other";
}

export function mapArea(title, url) {
  const blob = `${title} ${url}`.toLowerCase();
  for (const [needle, area] of AREA_KEYWORDS) {
    if (blob.includes(needle)) return area;
  }
  if (/0x6ad64|0x6ad65|0x6ad66|0x6ad669|0x6ad614|0x6ad638|0x6ad642|0x6ad643|0x6ad667/.test(url)) return "Melbourne";
  if (/0x6b12/.test(url)) return "Sydney";
  if (/0x31da/.test(url)) return "Singapore";
  if (/1s0x5f[0-9a-f]/i.test(url)) return "Hokkaido";
  if (/0x6d318|0x6d322|0x6d375|0xa9d54|0xa9d51|0xa9d4e|0x6d2b|0x6d2c|0x6d2e|0x6d2f/.test(url)) return "South Island";
  if (/1s0x6d0[b-f][0-9a-f]/i.test(url) || /0x6d0d/.test(url)) return "Auckland";
  if (/0x6d144|0x6d12d|0x6d6d|0x6d6e|0x6d6f|0x6d69|0x6d38b|0x6d0cdb|0x6d6bfd|0x6d2a|0x6d12|0x6d13|0x6d14/.test(url)) return "North Island";
  if (/0x6d/.test(url)) return "North Island";
  return "North Island";
}

export function isTopPick(tags) {
  return /top\s*picks?/i.test(String(tags || "").trim());
}

/** Strip UTF-8 BOM from exported text (browser fetch or editors). */
export function normalizeCsvFileText(text) {
  if (!text) return text;
  if (text.charCodeAt(0) === 0xfeff) return text.slice(1);
  return text;
}

function hasCjkOrHangulOrKana(s) {
  return /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uff66-\uff9f]/.test(s);
}

/**
 * Decode the /place/… segment from a google.com/maps URL (handles mojibake in Takeout CSV Title).
 */
export function extractPlaceTitleFromGoogleMapsUrl(url) {
  try {
    const m = String(url).match(/\/place\/([^/?@]+)/);
    if (!m) return null;
    let seg = m[1].replace(/\+/g, " ");
    seg = decodeURIComponent(seg);
    seg = seg.replace(/\s+/g, " ").trim();
    return seg || null;
  } catch {
    return null;
  }
}

export function shouldPreferUrlDerivedTitle(csvTitle, urlTitle) {
  if (!urlTitle?.trim()) return false;
  const csv = (csvTitle || "").trim();
  if (!csv) return true;
  if (/\uFFFD/.test(csv)) return true;
  const qCount = (csv.match(/\?/g) || []).length;
  if (qCount >= 3) return true;
  if (/€/.test(csv) && /\?/.test(csv)) return true;
  if (hasCjkOrHangulOrKana(urlTitle) && !hasCjkOrHangulOrKana(csv) && qCount >= 1) return true;
  const nonSpace = csv.replace(/\s/g, "");
  if (nonSpace.length > 2 && qCount / nonSpace.length >= 0.35) return true;
  return false;
}

function parseNum(s) {
  if (s == null || s === "") return null;
  const n = parseFloat(String(s).replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

function parseIntReviews(s) {
  if (s == null || s === "") return null;
  const n = parseInt(String(s).replace(/,/g, ""), 10);
  return Number.isFinite(n) ? n : null;
}

export function rowToPlace(headers, row) {
  const H = headers.map((h) => h.trim());
  const ix = (name) => H.findIndex((x) => x.toLowerCase() === name.toLowerCase());
  const get = (name) => {
    const i = ix(name);
    return i >= 0 ? (row[i] || "").trim() : "";
  };

  const url = get("URL");
  if (!url.startsWith("http")) return null;

  let title = get("Title").trim();
  const urlTitle = extractPlaceTitleFromGoogleMapsUrl(url);
  if (urlTitle && shouldPreferUrlDerivedTitle(title, urlTitle)) {
    title = urlTitle;
  }
  if (!title) return null;

  const tags = get("Tags");
  let rating = parseNum(get("Rating"));
  let reviewCount = parseIntReviews(get("Reviews"));
  const price = get("Price") || null;
  const summary = get("Description") || get("Comment") || get("Note") || "";
  const address = get("Address") || "";

  const area = mapArea(title, url);

  // Manual fix for Yamanaka if missing
  if (title.toLowerCase().includes("yamanaka")) {
    if (rating == null) rating = 4.6;
    if (reviewCount == null) reviewCount = 182;
  }

  // Logic for $ icons if missing
  let priceLabel = price;
  if (!priceLabel && summary) {
    // Try to extract a numeric price from summary (very heuristic)
    const match = summary.match(/[$¥]\s*(\d+(?:,\d+)*)/);
    if (match) {
      const val = parseFloat(match[1].replace(/,/g, ""));
      if (area === "Hokkaido") {
        if (val < 2000) priceLabel = "$";
        else if (val <= 5000) priceLabel = "$$";
        else priceLabel = "$$$";
      } else {
        if (val < 20) priceLabel = "$";
        else if (val <= 50) priceLabel = "$$";
        else priceLabel = "$$$";
      }
    }
  }

  return {
    title,
    url,
    category: mapCuisine(title),
    neighborhood: area,
    featured: isTopPick(tags),
    rating,
    reviewCount,
    price: priceLabel || null,
    summary: summary || null,
    address: address || null,
  };
}

export function buildPlacesFromTable(table) {
  if (table.length < 2) return [];
  const headers = table[0].map((h) => h.trim());
  const places = [];
  for (let r = 1; r < table.length; r++) {
    const p = rowToPlace(headers, table[r]);
    if (p) places.push(p);
  }
  return places;
}
