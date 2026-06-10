const HIDE_SELECTORS = [
  '[id*="google_ads"]',
  '[id*="advert"]',
  '[id*="sponsored"]',
  '[id*="ad-"]',
  '[id*="_ad_"]',
  '[id="ad"]',
  '[id="ads"]',
  '[id="advertisement"]',
  '[class*="advert"]',
  '[class*="sponsored"]',
  '[class*="ad-"]',
  '[class*="_ad_"]',
  '[class="ad"]',
  '[class="ads"]',
  '[class="advertisement"]',
  "ins.adsbygoogle",
  ".google-advertisement",
  '[data-ad-slot]',
  '[data-ad-client]',
  '[data-ad-format]',
  '[id*="taboola"]',
  '[class*="taboola"]',
  '[id*="outbrain"]',
  '[class*="outbrain"]',
  '[class*="ad-container"]',
  '[class*="ad-wrapper"]',
  '[class*="ad-slot"]',
  '[class*="ad-unit"]',
  '[class*="ad-box"]',
  '[class*="ad-banner"]',
  '[class*="ad-placeholder"]',
  '[class*="ad-label"]',
  '[class*="ad-area"]',
  '[class*="ad-section"]',
  '[class*="ad-wrap"]',
  '[class*="ad-holder"]',
  '[class*="ad-sidebar"]',
  '[class*="ad-footer"]',
  '[class*="ad-header"]',
  '[class*="ad-mid"]',
  '[class*="ad-top"]',
  '[class*="ad-bottom"]',
  '[class*="ads-container"]',
  '[class*="ads-wrapper"]',
  '[class*="ads-slot"]',
  '[class*="ads-box"]',
  '[class*="ads-banner"]',
  '[class*="ads-placeholder"]',
  '[class*="ads-area"]',
  '[class*="ads-section"]',
  '[class*="ads-wrap"]',
  '[class*="ads-holder"]',
  '[class*="ads-sidebar"]',
  '[class*="amzn-ad"]',
  '[class*="amazon-ad"]',
  '[id*="amzn-ad"]',
  '[id*="amazon-ad"]',
  '[class*="sponsor"]',
  '[id*="sponsor"]',
  '[class*="promo"]',
  '[id*="promo"]',
  '[class*="banner-ad"]',
  '[id*="banner-ad"]',
  '[class*="leaderboard"]',
  '[id*="leaderboard"]',
];

const ANTIBLOCK_SELECTORS = [
  '[class*="adblock"]',
  '[class*="ad-block"]',
  '[class*="anti-ad"]',
  '[class*="blocker"]',
  '[class*="blocked"]',
  '[class*="adblocker"]',
  '[id*="adblock"]',
  '[id*="ad-block"]',
  '[id*="anti-ad"]',
  '[id*="blocker"]',
  '[id*="blocked"]',
  '[id*="adblocker"]',
  '[class*="overlay"][class*="ads"]',
  '[class*="modal"][class*="ads"]',
  '[class*="popup"][class*="ads"]',
  '[id*="overlay"][id*="ads"]',
  '[id*="modal"][id*="ads"]',
  '[id*="popup"][id*="ads"]',
  '[class*="wall"][class*="ad"]',
  '[id*="wall"][id*="ad"]',
  '[class*="paywall"]',
  '[id*="paywall"]',
];

const ANTI_TEXTS = [
  "ad blocker",
  "adblock",
  "ad block",
  "whitelist",
  "disable your",
  "allow ads",
  "turn off",
  "pause ad",
  "support us",
];

let totalBlocked = 0;

function reportCount() {
  chrome.runtime.sendMessage({ type: "adCount", count: totalBlocked });
}

function collapseElement(el) {
  el.style.setProperty("display", "none", "important");
  el.style.setProperty("visibility", "hidden", "important");
  el.style.setProperty("pointer-events", "none", "important");
  el.style.setProperty("min-height", "0", "important");
  el.style.setProperty("min-width", "0", "important");
  el.style.setProperty("height", "0", "important");
  el.style.setProperty("width", "0", "important");
  el.style.setProperty("max-height", "0", "important");
  el.style.setProperty("max-width", "0", "important");
  el.style.setProperty("opacity", "0", "important");
  el.style.setProperty("margin", "0", "important");
  el.style.setProperty("padding", "0", "important");
}

function removeOverlay() {
  document.body.style.removeProperty("overflow");
  document.body.style.removeProperty("position");
  document.documentElement.style.removeProperty("overflow");
  document.documentElement.style.removeProperty("position");
  document.querySelector('[style*="overflow: hidden"]')?.style.removeProperty("overflow");
  document.querySelector('[style*="overflow:hidden"]')?.style.removeProperty("overflow");
}

function hideAds() {
  let found = 0;
  for (const sel of HIDE_SELECTORS) {
    for (const el of document.querySelectorAll(sel)) {
      if (el.offsetParent !== null || el.style.display !== "none") {
        found++;
      }
      collapseElement(el);
    }
  }
  if (found > 0) {
    totalBlocked += found;
    reportCount();
  }
}

function blockAntiBlock() {
  for (const sel of ANTIBLOCK_SELECTORS) {
    for (const el of document.querySelectorAll(sel)) {
      collapseElement(el);
    }
  }
  for (const el of document.querySelectorAll("div, section, aside, dialog")) {
    const text = el.textContent.toLowerCase();
    if (ANTI_TEXTS.some((t) => text.includes(t))) {
      const style = getComputedStyle(el);
      const isOverlay =
        style.position === "fixed" ||
        style.position === "absolute" ||
        style.zIndex > 100 ||
        el.closest('[style*="fixed"]') ||
        el.closest('[style*="absolute"]') ||
        el.closest('[style*="z-index"]');
      if (isOverlay) {
        if (el.offsetParent !== null || el.style.display !== "none") {
          totalBlocked++;
        }
        collapseElement(el);
      }
    }
  }
  removeOverlay();
  reportCount();
}

hideAds();
blockAntiBlock();

new MutationObserver(() => {
  hideAds();
  blockAntiBlock();
}).observe(document.documentElement, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["style", "class"],
});
