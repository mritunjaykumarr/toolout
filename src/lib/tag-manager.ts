export const GTM_ID = "GTM-PQQ7VM3Z";

/**
 * Inline <head> script. Google Consent Mode: the defaults must be set before Tag Manager loads,
 * so this script sets them and then adds the loader. Until the visitor accepts, storage stays
 * "denied" and Google tags may not set cookies. CookieConsentBanner sends the later update.
 */
export function tagManagerScript(consentKey: string) {
  return `(function(w,d){w.dataLayer=w.dataLayer||[];w.gtag=function(){w.dataLayer.push(arguments)};var ok=false;try{ok=JSON.parse(localStorage.getItem(${JSON.stringify(consentKey)})||"{}").analyticsAndAds===true}catch(e){}var v=ok?"granted":"denied";w.gtag("consent","default",{ad_storage:v,ad_user_data:v,ad_personalization:v,analytics_storage:v});w.gtag("set","ads_data_redaction",true);w.gtag("js",new Date());w.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});var s=d.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtm.js?id=${GTM_ID}";d.head.appendChild(s)})(window,document);`;
}
