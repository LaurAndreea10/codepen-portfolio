(() => {
  "use strict";
  const config = Object.freeze({
    projectCount: 107,
    repositoryCount: "20+",
    accessibilityScore: 100,
    updated: "2026-12-29"
  });
  window.PORTFOLIO_CONFIG = config;

  // Only rewrites stale project counts ("85 proiecte", "86 live projects"), never other numbers.
  const COUNT_RE = /\b(?:84|85|86|87|88|89|90|91|92|93|94|95|96|97|98|99|100|101|102|103|104|105|106)(?=\s+(?:de\s+)?(?:proiecte|projects|live|public))/gi;
  // Any listed count that differs from the canonical one is stale (88 was missing here before; 91–95 added when the count reached 96; 96 added at 97; 97–98 added at 99; 99 added at 100).
  const HAS_COUNT = new RegExp(String.raw`\b(?!${config.projectCount}\b)(?:84|85|86|87|88|89|90|91|92|93|94|95|96|97|98|99|100|101|102|103|104|105|106)(?=\s+(?:de\s+)?(?:proiecte|projects|live|public))`, "i");
  function replaceCount(value) {
    return value.replace(COUNT_RE, String(config.projectCount));
  }

  function syncPublicMetrics() {
    document.querySelectorAll("[data-project-count]").forEach(el => { el.textContent = String(config.projectCount); });
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      if (HAS_COUNT.test(node.nodeValue)) {
        node.nodeValue = replaceCount(node.nodeValue);
      }
    });

    document.querySelectorAll("[aria-label]").forEach(node => {
      const label = node.getAttribute("aria-label");
      if (label && HAS_COUNT.test(label)) {
        node.setAttribute("aria-label", replaceCount(label));
      }
    });

    document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]').forEach(meta => {
      const value = meta.getAttribute("content") || "";
      meta.setAttribute("content", replaceCount(value));
    });

    document.querySelectorAll('script[type="application/ld+json"]').forEach(script => {
      script.textContent = replaceCount(script.textContent);
    });
  }

  // The pages already ship the canonical number, so this is only a safety net:
  // run it when the browser is idle instead of during start-up.
  const later = () => ("requestIdleCallback" in window) ? requestIdleCallback(syncPublicMetrics, { timeout: 3000 }) : setTimeout(syncPublicMetrics, 300);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", later, { once: true });
  } else {
    later();
  }
})();
