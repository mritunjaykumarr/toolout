import puppeteer from 'puppeteer';

(async () => {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 360, height: 800 });
    
    // We can test by reading raw built HTML or hitting localhost:3000 if running
    console.log('Puppeteer available for 360px viewport check');
  } catch (err) {
    console.log('Puppeteer check note:', err.message);
  } finally {
    if (browser) await browser.close();
  }
})();
