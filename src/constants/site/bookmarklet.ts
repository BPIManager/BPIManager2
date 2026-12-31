import { SITE_URL } from "@/constants/site/url";

export const BOOKMARKLET_SOURCE_URL =
  "https://github.com/BPIManager/IIDX-Scraping-Bookmarklet";

export const BOOKMARKLET_CODE = `javascript:(function(){var s=document.createElement('script');s.src='${SITE_URL}/bookmarklet.js?t='+Date.now();document.body.appendChild(s);})();`;
