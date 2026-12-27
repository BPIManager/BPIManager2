import "@/styles/globals.css";

import { useEffect } from "react";
import { UserProvider } from "@/contexts/users/UserContext";
import { LocaleProvider } from "@/contexts/locale/LocaleContext";
import { FeedbackProvider } from "@/contexts/feedback/FeedbackContext";
import type { AppProps } from "next/app";
import { PagesProgressBar as ProgressBar } from "next-nprogress-bar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import Splash from "@/components/partials/shell/Splash";
import LocaleDetectionModal from "@/components/partials/common/LocaleDetectionModal";
import AccountSettings from "@/components/partials/modal/AccountSettings";
import { updateFavicon } from "@/components/ui/bpim-logo";
import V34Background from "@/components/partials/shell/V34Background";
import V20Background from "@/components/partials/shell/V20Background";

/** ページ移動中の上の棒と、右上のタイル（見た目は globals.css の .progress-tiles） */
const PROGRESS_TEMPLATE =
  '<div class="bar" role="bar"><div class="peg"></div></div>' +
  '<div class="spinner" role="spinner"><div class="progress-tiles"><i></i><i></i><i></i><i></i></div></div>';

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    updateFavicon();
    const observer = new MutationObserver(updateFavicon);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <ProgressBar
        height="3px"
        color="#3182ce"
        options={{ template: PROGRESS_TEMPLATE }}
        shallowRouting
      />
      <V34Background />
      <V20Background />
      <LocaleProvider>
        <UserProvider>
          <TooltipProvider>
            <FeedbackProvider>
              <Splash />
              <Toaster />
              <LocaleDetectionModal />
              <AccountSettings />
              <Component {...pageProps} />
            </FeedbackProvider>
          </TooltipProvider>
        </UserProvider>
      </LocaleProvider>
    </>
  );
}
