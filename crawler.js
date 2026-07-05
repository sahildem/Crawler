const cheerio =
    require(
        "cheerio"
    );

const PAGES = [
    "",
    "/contact",
    "/contact-us",
    "/about",
    "/about-us",
    "/team",
    "/company",
    "/support",
    "/careers",
    "/services"
];

async function crawlWebsite(
    browser,
    base
) {

    const context =
        await browser.newContext();

    await context.route(
        "**/*",
        route => {

            const t =
                route
                    .request()
                    .resourceType();

            if (
                [
                    "image",
                    "font",
                    "media",
                    "stylesheet"
                ]
                    .includes(
                        t
                    )
            )
                route.abort();

            else
                route.continue();

        }
    );

    const page =
        await context.newPage();

    const found =
        new Set();

    for (
        const p
        of PAGES
    ) {

        try {

            const url =
                base
                    .replace(
                        /\/$/,
                        ""
                    ) +
                p;

            await page.goto(
                url,
                {
                    waitUntil:
                        "domcontentloaded",
                    timeout:
                        12000
                }
            );

            const html =
                await page.content();

            const $ =
                cheerio.load(
                    html
                );

            const text =
                html +
                "\n" +
                $("body")
                    .text();

            (
                text.match(
                    /[a-zA-Z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi
                )
                ||
                []
            )
                .forEach(
                    x => {

                        if (
                            !x.includes(
                                ".png"
                            )
                            &&
                            !x.includes(
                                ".jpg"
                            )
                            &&
                            !x.includes(
                                "example"
                            )
                        ) {
                            found.add(
                                x
                            );
                        }

                    }
                );

            $('a[href^="mailto:"]')
                .each(
                    (
                        i,
                        e
                    ) => {

                        const v =
                            $(e)
                                .attr(
                                    "href"
                                )
                                .replace(
                                    "mailto:",
                                    ""
                                );

                        found.add(
                            v
                        );

                    }
                );

        } catch { }

    }

    await page.close();

    await context.close();

    return [
        ...found
    ];

}

module.exports =
    crawlWebsite;