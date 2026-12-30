// Takes the picture that shows up when the page is shared. node make/card.mjs URL OUT.png
const { chromium } = await import(process.env.PLAYWRIGHT);
const [url, out] = process.argv.slice(2);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(url);
await p.addStyleTag({ content: "h1{font-size:70px!important} header p{font-size:21px!important}" });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: out });
await b.close();
