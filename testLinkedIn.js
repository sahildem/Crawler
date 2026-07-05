const scrapeLinkedIn = require('./linkedinScraper');

(async () => {
  const query = "software engineer AND developer";

  const results = await scrapeLinkedIn(query);

  console.log("\n✅ RESULTS:\n");
  console.log(JSON.stringify(results, null, 2));
})();