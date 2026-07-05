const { chromium } = require('playwright');

async function scrapeReviews(searchQuery) {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  console.log("🔍 Searching:", searchQuery);

  await page.goto(`https://www.google.com/maps/search/${encodeURIComponent(searchQuery)}`);

  // wait for search results
  await page.waitForSelector('div[role="article"]', { timeout: 15000 });

  // click first result
  await page.locator('div[role="article"]').first().click();

  await page.waitForTimeout(4000);

  // =========================
  // 🔥 CLICK REVIEWS BUTTON
  // =========================
  const reviewButton = page.locator('button:has-text("reviews")').first();

  if (await reviewButton.count() === 0) {
    throw new Error("Reviews button not found");
  }

  await reviewButton.click();
  await page.waitForTimeout(4000);

  // =========================
  // 🔥 SCROLL CORRECT PANEL
  // =========================
  await page.waitForSelector('div[role="article"], div.jftiEf', { timeout: 15000 });

  const scrollable = page.locator('div.m6QErb.DxyBCb.kA9KIf.dS8AEf').last();

  if (await scrollable.count() === 0) {
    throw new Error("Reviews scroll container not found");
  }

  for (let i = 0; i < 25; i++) {
    await scrollable.evaluate(el => el.scrollTop += 1200);
    await page.waitForTimeout(1000);
  }

  // =========================
  // 🔥 EXTRACT REVIEWS (ROBUST)
  // =========================
  const reviews = await page.evaluate(() => {
    const results = [];

    const cards = document.querySelectorAll('div[role="article"], div.jftiEf');

    cards.forEach(card => {

      const textEl =
        card.querySelector('[data-review-text]') ||
        card.querySelector('.wiI7pd') ||
        card.querySelector('.MyEned');

      const text = textEl ? textEl.innerText.trim() : "";

      let rating = null;

      const ratingEl = card.querySelector('[role="img"]');

      if (ratingEl) {
        const label = ratingEl.getAttribute('aria-label') || "";
        const match = label.match(/(\d+(\.\d+)?)/);
        rating = match ? parseFloat(match[0]) : null;
      }

      const user =
        card.querySelector('.d4r55')?.innerText ||
        card.querySelector('.X43Kjb')?.innerText ||
        "";

      if (text && text.length > 10) {
        results.push({ user, text, rating });
      }
    });

    return results;
  });

  // =========================
  // ⭐ OVERALL RATING (ROBUST)
  // =========================
  let overallRating = 0;

  try {
    const ratingText = await page.evaluate(() => {
      const el = document.querySelector('span[aria-label*="stars"]');
      return el ? el.getAttribute('aria-label') : "";
    });

    const match = ratingText.match(/(\d+(\.\d+)?)/);
    overallRating = match ? parseFloat(match[0]) : 0;
  } catch {}

  await browser.close();

  return {
    overallRating,
    reviews
  };
}

module.exports = scrapeReviews;