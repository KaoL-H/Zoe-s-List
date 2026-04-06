/**
 * Enriches place rows using Google Places API (New): rating, reviews, price, summary, address, display name.
 * Requires GOOGLE_MAPS_API_KEY with Places API (New) enabled. Set --enrich on build or ENRICH_PLACES=1.
 *
 * Docs: https://developers.google.com/maps/documentation/places/web-service/op-overview
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mapCuisine } from "./places-normalize.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const CACHE_PATH = join(root, ".places-enrich-cache.json");

const AREA_SEARCH_SUFFIX = {
  Auckland: "Auckland New Zealand",
  "North Island": "New Zealand",
  "South Island": "New Zealand",
  Melbourne: "Melbourne Victoria Australia",
  Sydney: "Sydney NSW Australia",
  Hokkaido: "Hokkaido Japan",
  Singapore: "Singapore",
};

/** Circle bias (rough centroid, ~80 km) to disambiguate common names */
const AREA_LOCATION_BIAS = {
  Auckland: { latitude: -36.8485, longitude: 174.7633, radius: 50000 },
  "North Island": { latitude: -39.0, longitude: 175.5, radius: 50000 },
  "South Island": { latitude: -43.5, longitude: 172.0, radius: 50000 },
  Melbourne: { latitude: -37.8136, longitude: 144.9631, radius: 50000 },
  Sydney: { latitude: -33.8688, longitude: 151.2093, radius: 50000 },
  Hokkaido: { latitude: 43.2203, longitude: 142.8635, radius: 50000 },
  Singapore: { latitude: 1.3521, longitude: 103.8198, radius: 35000 },
};

const ADDRESS_HINTS = {
  Auckland: [/new zealand/i, /\bnz\b/i],
  "North Island": [/new zealand/i, /\bnz\b/i],
  "South Island": [/new zealand/i, /\bnz\b/i],
  Melbourne: [/australia/i, /\bvic\b/i, /victoria/i],
  Sydney: [/australia/i, /\bnsw\b/i, /new south wales/i],
  Hokkaido: [/japan/i, /hokkaido/i],
  Singapore: [/singapore/i],
};

function loadCache() {
  if (!existsSync(CACHE_PATH)) return {};
  try {
    return JSON.parse(readFileSync(CACHE_PATH, "utf8"));
  } catch {
    return {};
  }
}

function saveCache(cache) {
  writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 0), "utf8");
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function priceLevelToLabel(level) {
  if (!level || level === "PRICE_LEVEL_UNSPECIFIED") return null;
  const map = {
    PRICE_LEVEL_FREE: "Free",
    PRICE_LEVEL_INEXPENSIVE: "$",
    PRICE_LEVEL_MODERATE: "$$",
    PRICE_LEVEL_EXPENSIVE: "$$$",
    PRICE_LEVEL_VERY_EXPENSIVE: "$$$$",
  };
  return map[level] || null;
}

function addressMatchesArea(address, area) {
  if (!address) return false;
  const hints = ADDRESS_HINTS[area];
  if (!hints) return true;
  return hints.some((re) => re.test(address));
}

/**
 * @param {string} resourceName e.g. places/ChIJ...
 */
function placeDetailsUrl(resourceName) {
  const id = resourceName.replace(/^places\//, "");
  return `https://places.googleapis.com/v1/places/${encodeURIComponent(id)}`;
}

async function searchText(textQuery, apiKey, area) {
  const bias = AREA_LOCATION_BIAS[area];
  const body = {
    textQuery,
    maxResultCount: 5,
    languageCode: "en",
  };
  if (bias) {
    body.locationBias = {
      circle: {
        center: { latitude: bias.latitude, longitude: bias.longitude },
        radius: bias.radius,
      },
    };
  }

  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.error?.message || res.statusText;
    throw new Error(`searchText ${res.status}: ${msg}`);
  }
  return data.places || [];
}

async function fetchPlaceDetails(resourceName, apiKey) {
  const url = placeDetailsUrl(resourceName);
  const res = await fetch(url, {
    headers: {
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "id,displayName,rating,userRatingCount,priceLevel,formattedAddress,editorialSummary",
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.error?.message || res.statusText;
    throw new Error(`placeDetails ${res.status}: ${msg}`);
  }
  return data;
}

function pickSearchCandidate(places, area) {
  for (const p of places) {
    const addr = p.formattedAddress || "";
    if (addressMatchesArea(addr, area)) return p;
  }
  return places[0] || null;
}

/**
 * @param {object[]} places from buildPlacesFromTable
 * @param {string} apiKey
 * @param {{ delayMs?: number, useCache?: boolean }} opts
 */
export async function enrichPlaces(places, apiKey, opts = {}) {
  const delayMs = opts.delayMs ?? 180;
  const useCache = opts.useCache !== false;
  const cache = useCache ? loadCache() : {};
  const out = [];
  let hits = 0;
  let misses = 0;
  let apiOk = 0;

  const persist = () => {
    if (useCache) saveCache(cache);
  };

  for (let i = 0; i < places.length; i++) {
    const p = places[i];
    const cacheKey = p.url;
    if (useCache && cache[cacheKey]?.details) {
      out.push(applyDetails(p, cache[cacheKey].details));
      hits++;
      continue;
    }

    const suffix = AREA_SEARCH_SUFFIX[p.neighborhood] || "";
    const textQuery = `${p.title} ${suffix}`.trim();

    try {
      const results = await searchText(textQuery, apiKey, p.neighborhood);
      const candidate = pickSearchCandidate(results, p.neighborhood);
      const placeRef = candidate?.id || candidate?.name;
      if (!placeRef) {
        misses++;
        out.push({ ...p });
        await sleep(delayMs);
        continue;
      }

      const details = await fetchPlaceDetails(placeRef, apiKey);
      if (useCache) {
        cache[cacheKey] = { details, updatedAt: new Date().toISOString() };
        if ((i + 1) % 25 === 0) persist();
      }

      out.push(applyDetails(p, details));
      apiOk++;
    } catch (e) {
      console.warn(`[enrich] ${p.title}:`, e.message || e);
      misses++;
      out.push({ ...p });
    }

    if ((i + 1) % 20 === 0) {
      console.log(`[enrich] ${i + 1}/${places.length}…`);
    }
    await sleep(delayMs);
  }

  persist();
  console.log(
    `[enrich] Done. Cache hits: ${hits}, new API merges: ${apiOk}, failed/skipped: ${misses}`
  );
  return out;
}

function applyDetails(place, details) {
  const apiName = details.displayName?.text?.trim();
  const title = apiName || place.title;
  const summary = details.editorialSummary?.text || place.summary;
  const priceLabel = priceLevelToLabel(details.priceLevel);

  return {
    ...place,
    title,
    category: apiName ? mapCuisine(title) : place.category,
    rating: details.rating != null ? details.rating : place.rating,
    reviewCount: details.userRatingCount != null ? details.userRatingCount : place.reviewCount,
    price: priceLabel || place.price,
    summary: summary || place.summary,
    address: details.formattedAddress || place.address,
    googlePlaceId: details.id || place.googlePlaceId,
  };
}
