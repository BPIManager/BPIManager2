import { Html, Head, Main, NextScript } from "next/document";
import Script from "next/script";
import { DEFAULT_THEME, STORAGE_KEY, THEMES } from "@/hooks/common/useTheme";

const fontScript = `
(function() {
  var FONT_STORAGE_KEY = 'bpim2-font';
  var FONTS = {
    'mplus': {
      param: 'family=M+PLUS+Rounded+1c:wght@400;500;700',
      css: "'M PLUS Rounded 1c', sans-serif"
    },
    'sawarabi-mincho': {
      param: 'family=Sawarabi+Mincho',
      css: "'Sawarabi Mincho', serif"
    },
    'sawarabi-gothic': {
      param: 'family=Sawarabi+Gothic',
      css: "'Sawarabi Gothic', sans-serif"
    },
    'noto-sans-jp': {
      param: 'family=Noto+Sans+JP:wght@400;500;700',
      css: "'Noto Sans JP', sans-serif"
    }
  };
  var stored = localStorage.getItem(FONT_STORAGE_KEY);
  if (stored && FONTS[stored]) {
    var def = FONTS[stored];
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?' + def.param + '&display=swap';
    document.head.appendChild(link);
    document.documentElement.style.setProperty('--bpim-font-family', def.css);
  }
})();
`;

const themeScript = `
(function() {
  var STORAGE_KEY = ${JSON.stringify(STORAGE_KEY)};
  var DEFAULT = ${JSON.stringify(DEFAULT_THEME)};
  var valid = ${JSON.stringify(THEMES.map((t) => t.id))};
  var stored = localStorage.getItem(STORAGE_KEY);
  var theme = valid.indexOf(stored) !== -1 ? stored : DEFAULT;
  var html = document.documentElement;
  html.setAttribute('data-theme', theme);
  if (theme.startsWith('light')) {
    html.classList.remove('dark');
    html.classList.add('light');
    html.style.colorScheme = 'light';
  } else {
    html.classList.remove('light');
    html.classList.add('dark');
    html.style.colorScheme = 'dark';
  }
})();
`;

// ユーザープロパティ client で、アプリ（BPIM2-Flutter）とブラウザの利用を分ける。判定は isNativeApp と同じ
const gaScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('set', 'user_properties', {
  client: window.bpimApp || window.flutter_inappwebview ? 'app' : 'web'
});
gtag('config', 'G-98L27Y6ZDH');
`;

export default function Document() {
  return (
    <Html lang="ja" suppressHydrationWarning>
      <Head>
        <noscript>
          <style>{"[data-splash-root]{display:none}"}</style>
        </noscript>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <script dangerouslySetInnerHTML={{ __html: fontScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-98L27Y6ZDH"
        />
        <Script id="ga-init">{gaScript}</Script>
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
