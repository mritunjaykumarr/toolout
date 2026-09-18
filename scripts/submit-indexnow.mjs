/**
 * ToolOut - Instant IndexNow Submitter for Microsoft Bing, Yahoo & Yandex
 * 
 * Submits all active URLs to IndexNow API so that Microsoft Bing and Yahoo
 * immediately crawl and index toolout.online.
 */

const HOST = "toolout.online";
const KEY = "98f42e5b7c8941f1a23b612d08a176e5";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const URLS = [
  `https://${HOST}`,
  `https://${HOST}/tools/resume-builder`,
  `https://${HOST}/tools/exam-photo-resizer`,
  `https://${HOST}/tools/passport-photo-maker`,
  `https://${HOST}/tools/biodata-maker`,
  `https://${HOST}/tools/age-calculator`,
  `https://${HOST}/tools/doc-to-pdf`,
  `https://${HOST}/tools/ats-checker`,
  `https://${HOST}/tools/pdf-editor`,
  `https://${HOST}/tools/image-resizer`,
  `https://${HOST}/tools/qr-code-generator`,
  `https://${HOST}/tools/word-counter`,
  `https://${HOST}/tools/case-converter`,
  `https://${HOST}/tools/diff-checker`,
  `https://${HOST}/tools/password-generator`,
  `https://${HOST}/tools/invoice-generator`,
  `https://${HOST}/tools/file-converter`,
  `https://${HOST}/tools/json-formatter`,
  `https://${HOST}/tools/json-to-ts`,
  `https://${HOST}/tools/domain-checker`,
  `https://${HOST}/tools/pdf-suite`,
  `https://${HOST}/tools/og-preview`,
  `https://${HOST}/tools/recruiter-matcher`,
  `https://${HOST}/tools/bulk-mailer`,
  `https://${HOST}/tools/playground`,
  `https://${HOST}/tools/dev-utils`,
  `https://${HOST}/tools/irctc`,
  `https://${HOST}/contact`,
  `https://${HOST}/about`,
  `https://${HOST}/privacy`,
  `https://${HOST}/terms`,
];

const ENDPOINTS = [
  "https://api.indexnow.org/indexnow",
  "https://www.bing.com/indexnow",
  "https://yandex.com/indexnow"
];

async function submitIndexNow() {
  console.log(`🚀 Preparing IndexNow submission for ${URLS.length} URLs on ${HOST}...`);

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: URLS,
  };

  for (const endpoint of ENDPOINTS) {
    try {
      console.log(`📡 Pinging ${endpoint}...`);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        body: JSON.stringify(payload),
      });

      console.log(`✅ ${endpoint} responded with status: ${response.status} (${response.statusText || "OK"})`);
      if (response.status === 200 || response.status === 202) {
        console.log(`🎉 Successfully submitted to ${endpoint}!`);
      } else {
        const text = await response.text();
        console.log(`ℹ️ Details: ${text}`);
      }
    } catch (err) {
      console.error(`❌ Error submitting to ${endpoint}:`, err.message);
    }
  }

  console.log("🏁 IndexNow dispatch complete!");
}

submitIndexNow();
