const { chromium } =
    require("playwright");

async function scrapeGoogleMaps(
    query
) {

    const browser =
        await chromium.launch({
            headless: true
        });

    const page =
        await browser.newPage();

    const out = [];

    await page.goto(
        `https://www.google.com/maps/search/${encodeURIComponent(query)}`,
        {
            waitUntil:
                "domcontentloaded",
            timeout:
                30000
        }
    );

    await page.waitForSelector(
        'div[role="feed"]'
    );

    const feed =
        page.locator(
            'div[role="feed"]'
        );

    let previous = 0;
    let stable = 0;

    while (
        stable < 5
    ) {

        await feed.evaluate(
            e =>
                e.scrollBy(
                    0,
                    6000
                )
        );

        await page.waitForTimeout(
            1500
        );

        const current =
            await page
                .locator(
                    'a.hfpxzc'
                )
                .count();

        console.log(
            "Loaded:",
            current
        );

        if (
            current ===
            previous
        ) {
            stable++;
        }
        else {
            stable = 0;
        }

        previous = current;

        if (
            current >= 200
        )
            break;

    }

    const cards =
        page.locator(
            'a.hfpxzc'
        );

    const total =
        await cards.count();

    console.log(
        "Businesses:",
        total
    );

    for (
        let i = 0;
        i <
        Math.min(
            total,
            200
        );
        i++
    ) {

        try {

            await cards
                .nth(i)
                .click();

            await page.waitForTimeout(
                1800
            );

            const name =
                await page
                    .locator(
                        "h1"
                    )
                    .first()
                    .textContent()
                    .catch(
                        () => null
                    );

            const website =
                await page
                    .locator(
                        'a[data-item-id="authority"]'
                    )
                    .getAttribute(
                        "href"
                    )
                    .catch(
                        () => null
                    );

            if (
                website &&
                website.startsWith(
                    "http"
                )
            ) {

                out.push({
                    name,
                    website
                });

            }

        } catch { }

    }

    await browser.close();

    return out;

}

module.exports =
    scrapeGoogleMaps;