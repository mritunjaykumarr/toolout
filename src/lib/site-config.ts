// Keep site ownership metadata, the ad loader, and ads.txt in agreement.
// This is the publisher ID already configured by the site owner.
export const ADSENSE_CLIENT = "ca-pub-7211021479773356";
export const ADSENSE_PUBLISHER = ADSENSE_CLIENT.replace(/^ca-/, "");

// Ownership verification uses the meta tag and ads.txt independently of serving ads.
// Enable only after site approval and the account's consent settings are configured.
export const ADSENSE_ENABLED = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true";

export function isAdSupportedPath(pathname: string) {
  return pathname === "/" || (
    pathname.startsWith("/tools/") &&
    !["/tools/irctc", "/tools/terabox-downloader"].some(
      path => pathname === path || pathname.startsWith(`${path}/`),
    )
  );
}
