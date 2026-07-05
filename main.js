const { chromium } = require("playwright");
const scrapeGoogleMaps = require("./mapsScraper");
const crawlWebsite = require("./crawler");
const fs = require("fs");

const queries = require("./queries.json");

(async () => {

    console.log("HEADLESS LEAD SCRAPER\n");

    const browser =
        await chromium.launch({
            headless: true,
            args: [
                "--no-sandbox",
                "--disable-dev-shm-usage"
            ]
        });

    const all = [];

    const MAX_QUERIES = 3;
    const MAX_BUSINESSES = 200;

    let q = 0;

    outer:

    for (const title of queries.titles) {
        for (const city of queries.cities) {
            for (const country of queries.countries) {

                if (q >= MAX_QUERIES)
                    break outer;

                const search =
                    `${title} in ${city}, ${country}`;

                console.log("\n=================");
                console.log(search);

                const businesses =
                    await scrapeGoogleMaps(
                        search
                    );

                console.log(
                    "Maps:",
                    businesses.length
                );

                for (
                    let i = 0;
                    i <
                    Math.min(
                        businesses.length,
                        MAX_BUSINESSES
                    );
                    i++
                ) {

                    const biz =
                        businesses[i];

                    if (
                        !biz.website
                    )
                        continue;

                    console.log(
                        `[${i + 1}/${businesses.length}]`,
                        biz.name
                    );

                    try {

                        const emails =
                            await crawlWebsite(
                                browser,
                                biz.website
                            );

                        all.push({
                            business:
                                biz.name,
                            website:
                                biz.website,
                            emails
                        });

                    } catch { }

                }

                q++;

            }
        }
    }

    const cleaned =
        [
            ...new Map(
                all
                    .filter(
                        x =>
                            x.website
                    )
                    .map(
                        x =>
                            [
                                x.website,
                                x
                            ]
                    )
            ).values()
        ];

    fs.writeFileSync(
        "leads.json",
        JSON.stringify(
            cleaned,
            null,
            2
        )
    );

    console.log(
        `\nSaved ${cleaned.length} leads`
    );

    await browser.close();

})();