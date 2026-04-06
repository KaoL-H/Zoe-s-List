/**
 * Zoe's List — loads enriched places-data.js, falling back to raw CSV if necessary.
 */

import {
  parseCSV,
  buildPlacesFromTable,
  CAT_ORDER as FIXED_CAT_ORDER,
  AREA_ORDER,
  normalizeCsvFileText,
} from "./scripts/places-normalize.mjs";

function buildFromCsv(text) {
  const table = parseCSV(normalizeCsvFileText(text));
  const places = buildPlacesFromTable(table);
  return { PLACES: places, CAT_ORDER: FIXED_CAT_ORDER };
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    // Add cache buster to ensure fresh data
    s.src = src + "?v=" + Date.now();
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("script"));
    document.head.appendChild(s);
  });
}

async function loadData() {
  // 1. Try enriched JS first (result of node scripts/build.mjs)
  try {
    await loadScript("places-data.js");
    const P = globalThis.PLACES;
    let C = globalThis.CAT_ORDER;
    if (P && P.length && P[0].rating !== undefined) {
      console.log("Loaded enriched data from places-data.js");
      if (!C || !C.length) C = FIXED_CAT_ORDER;
      return { PLACES: P, CAT_ORDER: C };
    }
    throw new Error("not_enriched");
  } catch (e) {
    console.warn("Enriched data not found or incomplete, falling back to CSV...");
    // 2. Fallback to raw CSV
    try {
      const r = await fetch("Takeout/Takeout/Saved/Want%20to%20go.csv");
      if (!r.ok) throw new Error("fetch");
      return buildFromCsv(await r.text());
    } catch {
      // 3. Last resort: standard JS load without enrichment check
      const P = globalThis.PLACES;
      if (P && P.length) return { PLACES: P, CAT_ORDER: globalThis.CAT_ORDER || FIXED_CAT_ORDER };
      throw new Error("no_data");
    }
  }
}

function escapeHtml(s) {
  if (!s) return "";
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

function escapeAttr(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function safeUrl(u) {
  try {
    const x = new URL(u);
    if (x.protocol !== "http:" && x.protocol !== "https:") return "#";
    return x.href;
  } catch {
    return "#";
  }
}

function placeArea(p) {
  return p.neighborhood || "North Island";
}

function ratingBlock(p, prefix = "place-card") {
  if (p.rating == null || Number.isNaN(p.rating)) return `<div class="${prefix}-rating">—</div>`;
  
  const r = Math.min(5, Math.max(0, Number(p.rating)));
  const full = Math.floor(r);
  const partial = r - full;
  const reviews =
    p.reviewCount != null && p.reviewCount !== ""
      ? `<span class="${prefix}-reviews">(${Number(p.reviewCount).toLocaleString()})</span>`
      : "";
  
  let dots = "";
  for (let i = 0; i < 5; i++) {
    let fill = 0;
    if (i < full) fill = 1;
    else if (i === full && partial > 0) fill = partial;
    dots += `<span class="star-dot-wrap" aria-hidden="true"><span class="star-dot" style="--fill:${fill}"></span></span>`;
  }

  return `<div class="${prefix}-rating"><span class="${prefix}-rating-num">${r.toFixed(1)}</span><span class="${prefix}-stars">${dots}</span>${reviews}</div>`;
}

function cuisinePriceLine(p) {
  const cat = p.category || "Other";
  const price = p.price ? `<span class="place-card-price">${escapeHtml(p.price)}</span>` : "";
  const dot = p.price ? `<span class="place-card-dot">·</span>` : "";
  return `<div class="place-card-info"><span class="place-card-type">${escapeHtml(cat)}</span>${dot}${price}</div>`;
}

const ILLUSTRATIONS = {
  "Bakery": "Graphics/Bakery.svg",
  "Bakeries": "Graphics/Bakery.svg",
  "Bar": "Graphics/Bar.svg",
  "Bars": "Graphics/Bar.svg",
  "Café": "Graphics/Cafe.svg",
  "Cafes": "Graphics/Cafe.svg",
  "Cafe": "Graphics/Cafe.svg",
  "Chinese": "Graphics/Chinese.svg",
  "Filipino": "Graphics/Filipino.svg",
  "Fine Dining": "Graphics/Fine Dining.svg",
  "Italian": "Graphics/Italian.svg",
  "Japanese": "Graphics/Japanese.svg",
  "Korean": "Graphics/Korean.svg",
  "Malay": "Graphics/Malay.svg",
  "Pizza": "Graphics/Pizza.svg",
  "Street Food": "Graphics/Street Food.svg",
  "Thai": "Graphics/Thai.svg",
  "Other": "Graphics/Other.svg"
};

function featuredInner(p) {
  const summary = p.summary ? `<div class="featured-card-summary">${escapeHtml(p.summary)}</div>` : "";
  const addr = (p.address && p.address.trim()) || placeArea(p);
  const bottom = `<div class="featured-card-address">${escapeHtml(addr)}</div>`;
  return `
      <div class="featured-card-top">
        <div class="featured-card-title">${escapeHtml(p.title)}</div>
        ${ratingBlock(p, "featured-card")}
      </div>
      ${cuisinePriceLine(p).replace(/place-card/g, "featured-card")}
      ${summary}
      ${bottom}`;
}

let PLACES = [];
let CAT_ORDER = [];
let activeCategory = "all";
let activeNeighborhood = "all";
let searchQuery = "";

function animateCount(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let current = 0;
  const step = Math.ceil(target / 40) || 1;
  const interval = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(interval);
  }, 30);
}

function renderCategories() {
  const list = document.getElementById("categoryList");
  if (!list) return;
  const counts = {};
  PLACES.forEach((p) => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });

  let html = `<li><button type="button" class="cat-btn active" data-cat="all">All<span class="cat-count">${PLACES.length}</span></button></li>`;
  const pickCount = PLACES.filter((p) => p.featured).length;
  html += `<li><button type="button" class="cat-btn" data-cat="picks">Top picks<span class="cat-count">${pickCount}</span></button></li>`;

  FIXED_CAT_ORDER.forEach((cat) => {
    if (counts[cat]) {
      html += `<li><button type="button" class="cat-btn" data-cat="${escapeAttr(cat)}">${escapeHtml(cat)}<span class="cat-count">${counts[cat]}</span></button></li>`;
    }
  });

  Object.keys(counts)
    .filter((c) => !FIXED_CAT_ORDER.includes(c))
    .sort()
    .forEach((cat) => {
      html += `<li><button type="button" class="cat-btn" data-cat="${escapeAttr(cat)}">${escapeHtml(cat)}<span class="cat-count">${counts[cat]}</span></button></li>`;
    });

  list.innerHTML = html;

  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".cat-btn");
    if (!btn) return;
    list.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.cat;
    filterAndRender();
  });
}

function renderNeighborhoods() {
  const list = document.getElementById("neighborhoodList");
  if (!list) return;
  const counts = {};
  PLACES.forEach((p) => {
    const n = placeArea(p);
    counts[n] = (counts[n] || 0) + 1;
  });

  let html = '<li><button type="button" class="cat-btn hood-btn active" data-hood="all">All areas</button></li>';
  AREA_ORDER.forEach((area) => {
    if (counts[area]) {
      html += `<li><button type="button" class="cat-btn hood-btn" data-hood="${escapeAttr(area)}">${escapeHtml(area)}<span class="cat-count">${counts[area]}</span></button></li>`;
    }
  });
  Object.keys(counts)
    .filter((a) => !AREA_ORDER.includes(a))
    .sort((a, b) => counts[b] - counts[a] || a.localeCompare(b))
    .forEach((area) => {
      html += `<li><button type="button" class="cat-btn hood-btn" data-hood="${escapeAttr(area)}">${escapeHtml(area)}<span class="cat-count">${counts[area]}</span></button></li>`;
    });

  list.innerHTML = html;

  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".hood-btn");
    if (!btn) return;
    list.querySelectorAll(".hood-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeNeighborhood = btn.dataset.hood;
    filterAndRender();
  });
}

const mapsArrow =
  '<svg class="featured-card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7 17L17 7M17 7H7M17 7v10"/></svg>';

function renderFeatured(featured) {
  const scroll = document.getElementById("featuredScroll");
  if (!scroll) return;
  if (!featured.length) {
    scroll.innerHTML = "";
    return;
  }
  // Reveal all Top picks
  scroll.innerHTML = featured
    .map(
      (p) => `
    <a href="${safeUrl(p.url)}" target="_blank" rel="noopener" class="featured-card">
      ${featuredInner(p)}
      ${mapsArrow}
    </a>`
    )
    .join("");
  
  setupScrollButtons();
}

function setupScrollButtons() {
  const scroll = document.getElementById("featuredScroll");
  const prev = document.getElementById("prevBtn");
  const next = document.getElementById("nextBtn");
  if (!scroll || !prev || !next) return;

  const updateButtons = () => {
    prev.style.opacity = scroll.scrollLeft <= 0 ? "0.3" : "1";
    prev.style.pointerEvents = scroll.scrollLeft <= 0 ? "none" : "auto";
    const atEnd = scroll.scrollLeft + scroll.clientWidth >= scroll.scrollWidth - 10;
    next.style.opacity = atEnd ? "0.3" : "1";
    next.style.pointerEvents = atEnd ? "none" : "auto";
  };

  prev.onclick = () => {
    scroll.scrollBy({ left: -300, behavior: "smooth" });
  };
  next.onclick = () => {
    scroll.scrollBy({ left: 300, behavior: "smooth" });
  };

  scroll.onscroll = updateButtons;
  window.onresize = updateButtons;
  updateButtons();
}

function renderPlaces(places) {
  const main = document.getElementById("mainContent");
  const noResults = document.getElementById("noResults");
  if (!main || !noResults) return;

  if (places.length === 0) {
    main.innerHTML = "";
    noResults.classList.add("visible");
    return;
  }
  noResults.classList.remove("visible");

  const grouped = {};
  places.forEach((p) => {
    if (!grouped[p.category]) grouped[p.category] = [];
    grouped[p.category].push(p);
  });

  const sortedCats = Object.keys(grouped).sort((a, b) => {
    const ia = FIXED_CAT_ORDER.indexOf(a);
    const ib = FIXED_CAT_ORDER.indexOf(b);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });

  let html = "";
  sortedCats.forEach((cat, idx) => {
    const catPlaces = grouped[cat].sort((a, b) => {
      if (a.featured !== b.featured) return b.featured - a.featured;
      return a.title.localeCompare(b.title);
    });

    const illustrationPath = ILLUSTRATIONS[cat] || ILLUSTRATIONS["Other"];
    const illustrationHtml = illustrationPath 
      ? `<div class="section-illustration"><img src="${illustrationPath}" alt="" aria-hidden="true" style="width:120px;height:120px;display:block;"></div>`
      : "";

    html += `
      <section class="category-section reveal" style="animation-delay: ${idx * 0.05}s">
        <div class="section-header">
          ${illustrationHtml}
          <div class="section-header-content">
            <h2 class="section-title">${escapeHtml(cat)}</h2>
            <span class="section-count">${catPlaces.length} place${catPlaces.length !== 1 ? "s" : ""}</span>
          </div>
        </div>
        <div class="places-grid">
          ${catPlaces
            .map((p) => {
              const pick = p.featured
                ? `<span class="place-card-pick"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>TOP PICK</span>`
                : "";
              const summary = p.summary
                ? `<div class="place-card-summary">${escapeHtml(p.summary)}</div>`
                : "";
              const addr = (p.address && p.address.trim()) || placeArea(p);
              return `
            <a href="${safeUrl(p.url)}" target="_blank" rel="noopener" class="place-card">
              <div class="place-card-top">
                <div class="place-card-top-left">
                  ${pick}
                  <div class="place-card-title">${escapeHtml(p.title)}</div>
                </div>
                ${ratingBlock(p, "place-card")}
              </div>
              ${cuisinePriceLine(p)}
              ${summary}
              <div class="place-card-address">${escapeHtml(addr)}</div>
              <svg class="maps-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7 17L17 7M17 7H7M17 7v10"/></svg>
            </a>`;
            })
            .join("")}
        </div>
      </section>`;
  });

  main.innerHTML = html;
  requestAnimationFrame(() => {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
  });
}

function setupSearch() {
  const input = document.getElementById("searchInput");
  if (!input) return;
  let debounce;
  input.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      searchQuery = input.value.trim().toLowerCase();
      filterAndRender();
    }, 150);
  });
}

function matchesSearch(p) {
  if (!searchQuery) return true;
  const q = searchQuery;
  const sum = (p.summary || "").toLowerCase();
  const addr = (p.address || "").toLowerCase();
  return (
    p.title.toLowerCase().includes(q) ||
    sum.includes(q) ||
    addr.includes(q) ||
    p.category.toLowerCase().includes(q) ||
    placeArea(p).toLowerCase().includes(q)
  );
}

function filterAndRender() {
  let filtered = PLACES;

  if (activeCategory === "picks") filtered = filtered.filter((p) => p.featured);
  else if (activeCategory !== "all") filtered = filtered.filter((p) => p.category === activeCategory);

  if (activeNeighborhood !== "all") {
    filtered = filtered.filter((p) => placeArea(p) === activeNeighborhood);
  }

  if (searchQuery) filtered = filtered.filter(matchesSearch);

  const resCount = document.getElementById("resultCount");
  if (resCount) resCount.textContent = `${filtered.length} of ${PLACES.length} places`;

  updateFilterCounts();

  const featuredSection = document.getElementById("featuredSection");
  const hasPicks = PLACES.some((p) => p.featured);
  if (featuredSection) {
    if (activeCategory === "all" && !searchQuery && activeNeighborhood === "all" && hasPicks) {
      featuredSection.style.display = "";
    } else {
      featuredSection.style.display = "none";
    }
  }

  renderPlaces(filtered);
}

function updateFilterCounts() {
  let forCat = PLACES;
  if (activeNeighborhood !== "all") {
    forCat = forCat.filter((p) => placeArea(p) === activeNeighborhood);
  }
  if (searchQuery) forCat = forCat.filter(matchesSearch);

  document.querySelectorAll("#categoryList .cat-btn").forEach((btn) => {
    const cat = btn.dataset.cat;
    let count;
    if (cat === "all") count = forCat.length;
    else if (cat === "picks") count = forCat.filter((p) => p.featured).length;
    else count = forCat.filter((p) => p.category === cat).length;
    const span = btn.querySelector(".cat-count");
    if (span) span.textContent = count;
  });

  let forHood = PLACES;
  if (activeCategory === "picks") forHood = forHood.filter((p) => p.featured);
  else if (activeCategory !== "all") forHood = forHood.filter((p) => p.category === activeCategory);
  if (searchQuery) forHood = forHood.filter(matchesSearch);

  document.querySelectorAll("#neighborhoodList .hood-btn").forEach((btn) => {
    const hood = btn.dataset.hood;
    let count;
    if (hood === "all") count = forHood.length;
    else count = forHood.filter((p) => placeArea(p) === hood).length;
    const span = btn.querySelector(".cat-count");
    if (span) span.textContent = count;
  });
}

function setupScrollEffects() {
  const toolbar = document.getElementById("toolbar");
  if (!toolbar) return;
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 100) toolbar.classList.add("scrolled");
      else toolbar.classList.remove("scrolled");
    },
    { passive: true }
  );
}

function init() {
  const cuisinesPresent = new Set(PLACES.map((p) => p.category));
  const catCount = FIXED_CAT_ORDER.filter((c) => cuisinesPresent.has(c)).length;
  const featured = PLACES.filter((p) => p.featured);

  animateCount("totalCount", PLACES.length);
  animateCount("catCount", catCount);
  animateCount("pickCount", featured.length);

  renderCategories();
  renderNeighborhoods();
  const featuredSection = document.getElementById("featuredSection");
  if (featuredSection) {
    if (!featured.length) {
      featuredSection.style.display = "none";
    } else {
      renderFeatured(featured);
    }
  }
  filterAndRender();
  setupSearch();
  setupScrollEffects();
}

async function start() {
  try {
    const data = await loadData();
    PLACES = data.PLACES;
    CAT_ORDER = data.CAT_ORDER && data.CAT_ORDER.length ? data.CAT_ORDER : FIXED_CAT_ORDER;
    if (!PLACES.length) throw new Error("empty");
    document.getElementById("loadError").hidden = true;
    document.getElementById("appRoot").hidden = false;
    init();
  } catch (e) {
    console.error("Initialization error:", e);
    document.getElementById("loadError").hidden = false;
  }
}

start();
