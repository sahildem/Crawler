const { chromium } = require('playwright');
const fs = require('fs');

async function scrapeLinkedIn(searchQuery) {
  if (!fs.existsSync('linkedin.json')) {
    throw new Error("linkedin.json missing. Run saveSession.js first.");
  }

  const browser = await chromium.launch({
  headless: false,
  args: [
    '--disable-blink-features=AutomationControlled'
  ]
});

  const context = await browser.newContext({
    storageState: 'linkedin.json'
  });

  const page = await context.newPage();

  const url = `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(searchQuery)}`;

  console.log("Searching:", searchQuery);

  await page.goto(url, { waitUntil: 'domcontentloaded' });

  // 🔥 wait for initial render
  await page.waitForTimeout(5000);

  // =========================
  // 🚨 LOGIN / BLOCK CHECK
  // =========================
  const currentURL = page.url();

  if (currentURL.includes("login")) {
    throw new Error("Not logged in. Run saveSession.js again.");
  }

  const html = await page.content();

  if (html.includes("captcha") || html.includes("verify")) {
    throw new Error("LinkedIn is blocking (CAPTCHA/Verification)");
  }

  // =========================
  // 🔥 SCROLL (LOAD MORE RESULTS)
  // =========================
  for (let i = 0; i < 4; i++) {
  await page.mouse.wheel(0, 800 + Math.random() * 400);
  await page.waitForTimeout(2000 + Math.random() * 2000);
}
await page.waitForTimeout(3000 + Math.random() * 2000);

  // =========================
  // 🔥 ROBUST EXTRACTION (NO CLASS DEPENDENCY)
  // =========================
  const profiles = await page.evaluate(() => {
    const results = [];

    // 🔑 Key idea: LinkedIn profile links always contain "/in/"
    const links = document.querySelectorAll('a[href*="/in/"]');

    links.forEach(link => {
      const profileLink = link.href.split('?')[0];

      const name = link.innerText.trim();

      if (!name || name.length < 3) return;

      // Try to grab nearby text (title + location)
      const container = link.closest('div');

      let textBlock = container ? container.innerText : "";

      // Clean text
      textBlock = textBlock.replace(/\n+/g, ' ').trim();

      results.push({
        name,
        title: textBlock,
        profileLink
      });
    });

    // 🔥 Remove duplicates
    const unique = [];
    const seen = new Set();

    results.forEach(p => {
      if (!seen.has(p.profileLink)) {
        seen.add(p.profileLink);
        unique.push(p);
      }
    });

    return unique;
  });

  console.log("Profiles found:", profiles.length);

  await browser.close();

  return profiles;
}

module.exports = scrapeLinkedIn;