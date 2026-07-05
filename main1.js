const scrapeInstagram = require('./instagramScraper');

(async () => {
  const data = await scrapeInstagram("virat.kholi"); // test username
  console.log(JSON.stringify(data, null, 2));
})();