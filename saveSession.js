const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto("https://www.linkedin.com/login");

  console.log("Login manually and wait...");

  // 🔥 Wait until you're ACTUALLY logged in
  await page.waitForURL('https://www.linkedin.com/feed/', { timeout: 120000 });

  console.log("Logged in detected!");

  // 🔥 Extra safety delay
  await page.waitForTimeout(3000);

  await context.storageState({ path: 'linkedin.json' });

  console.log("Session saved correctly!");

  await browser.close();
})();