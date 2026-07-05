const scrapeReviews = require('./mapsReviewsScraper');
const analyzeReviews = require('./analyzeReviews');

(async () => {
  const place = "sky breeze restaurant";

  const data = await scrapeReviews(place);

  const analysis = analyzeReviews(data);

  console.log("\nFINAL RESULT\n");
  console.log({
    place,
    ...analysis
  });
})();