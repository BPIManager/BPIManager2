import type { Locale } from "@/lib/i18n/translations";

type Text = Record<Locale, string>;
const text = (ja: string, en: string, zhTW: string, ko: string): Text => ({ ja, en, "zh-TW": zhTW, ko });

export interface ConnectGuide {
  id: string;
  label: Text;
  /** URL を貼る代わりにコマンドで登録するアプリだけが持つ */
  command?: (endpoint: string) => string;
  steps: { title: Text; body: Text }[];
  link?: { label: Text; href: string; external?: boolean };
  note?: Text;
}

const same = (s: string) => text(s, s, s, s);

const OPEN = text("追加画面を開く", "Open the add screen", "開啟新增畫面", "추가 화면 열기");
const PASTE = text("URLを貼り付ける", "Paste the URL", "貼上網址", "URL 붙여넣기");
const LOGIN = text("BPIM2にログインする", "Log in to BPIM2", "登入 BPIM2", "BPIM2에 로그인");
const PASTE_BODY = text(
  "コピーしたURLを貼り付けて、追加する",
  "Paste the URL you copied and add it",
  "貼上複製的網址並新增",
  "복사한 URL을 붙여넣고 추가하기",
);
const LOGIN_BODY = text(
  "BPIM2が開くので、ログインして許可する",
  "When BPIM2 opens, log in and allow access",
  "BPIM2 開啟後，登入並允許連動",
  "BPIM2가 열리면 로그인하고 허용하기",
);

/** AI アプリごとの、BPIM2 の登録手順 */
export const CONNECT_GUIDES: ConnectGuide[] = [
  {
    id: "claude",
    label: same("Claude"),
    steps: [
      {
        title: OPEN,
        body: text(
          "左のメニューの「プラグイン」を開き、「追加」から「カスタムコネクタ」を選ぶ",
          "Open Plugins in the left menu, then choose Add and Custom connector",
          "開啟左側選單的「外掛程式」（Plugins），從「新增」選擇「自訂連接器」",
          "왼쪽 메뉴의 플러그인(Plugins)을 열고, 추가에서 커스텀 커넥터를 선택하기",
        ),
      },
      { title: PASTE, body: PASTE_BODY },
      {
        title: LOGIN,
        body: text(
          "「接続」を押すとBPIM2が開くので、ログインして許可する",
          "Press Connect to open BPIM2, then log in and allow access",
          "按下「連接」後會開啟 BPIM2，登入並允許連動",
          "연결을 누르면 BPIM2가 열리니, 로그인하고 허용하기",
        ),
      },
    ],
    link: {
      label: text("Claudeの追加画面を開く", "Open the add screen in Claude", "開啟 Claude 的新增畫面", "Claude 추가 화면 열기"),
      href: "https://claude.ai/customize/connectors",
      external: true,
    },
    note: text(
      "無料プランでも使えます（追加できるカスタムコネクタは1つまで）。",
      "This works on the free plan too, which allows one custom connector.",
      "免費方案也能使用（最多可新增 1 個自訂連接器）。",
      "무료 플랜에서도 사용할 수 있습니다(커스텀 커넥터는 1개까지).",
    ),
  },
  {
    id: "chatgpt",
    label: same("ChatGPT"),
    steps: [
      {
        title: OPEN,
        body: text(
          "「プラグイン」を開き、「＋」からカスタムMCPサーバーを追加する",
          "Open Plugins, press + and choose Add custom MCP server",
          "開啟「外掛程式」（Plugins），按「＋」新增自訂 MCP 伺服器",
          "플러그인(Plugins)을 열고, +에서 커스텀 MCP 서버를 추가하기",
        ),
      },
      {
        title: PASTE,
        body: text(
          "名前とURLを入れ、認証は「OAuth」を選ぶ",
          "Enter a name and the URL, and choose OAuth for authentication",
          "輸入名稱與網址，驗證方式選擇「OAuth」",
          "이름과 URL을 입력하고, 인증은 OAuth를 선택하기",
        ),
      },
      { title: LOGIN, body: LOGIN_BODY },
    ],
    note: text(
      "使えるかどうかはプランによって違います。「プラグイン」に追加の項目がないときは、ChatGPTの最新の案内を確認してください。",
      "Availability depends on your plan. If Plugins has no option to add a server, check the latest ChatGPT help.",
      "是否可用依方案而異。若「外掛程式」中沒有新增選項，請查看 ChatGPT 的最新說明。",
      "플랜에 따라 사용할 수 없을 수 있습니다. 플러그인에 추가 항목이 없으면 ChatGPT의 최신 안내를 확인해 주세요.",
    ),
  },
  {
    id: "claude-code",
    label: same("Claude Code"),
    command: (endpoint) => `claude mcp add --transport http bpim2 ${endpoint}`,
    steps: [
      {
        title: text("コマンドを実行する", "Run the command", "執行指令", "명령어 실행"),
        body: text(
          "コピーしたコマンドをターミナルに貼り付ける",
          "Paste the command you copied into your terminal",
          "將複製的指令貼到終端機",
          "복사한 명령어를 터미널에 붙여넣기",
        ),
      },
      {
        title: text("認証を始める", "Start signing in", "開始驗證", "인증 시작"),
        body: text(
          "Claude Codeで /mcp を開き、bpim2を選ぶ",
          "Open /mcp in Claude Code and choose bpim2",
          "在 Claude Code 開啟 /mcp，選擇 bpim2",
          "Claude Code에서 /mcp를 열고 bpim2를 선택하기",
        ),
      },
      {
        title: LOGIN,
        body: text(
          "ブラウザでBPIM2が開くので、ログインして許可する",
          "When BPIM2 opens in your browser, log in and allow access",
          "瀏覽器開啟 BPIM2 後，登入並允許連動",
          "브라우저에서 BPIM2가 열리면 로그인하고 허용하기",
        ),
      },
    ],
  },
  {
    id: "other",
    label: text("その他", "Other", "其他", "기타"),
    steps: [
      {
        title: OPEN,
        body: text(
          "AIアプリで、リモートMCPサーバーの追加画面を開く",
          "In your AI app, open the screen for adding a remote MCP server",
          "在 AI 應用程式開啟新增遠端 MCP 伺服器的畫面",
          "AI 앱에서 원격 MCP 서버 추가 화면을 열기",
        ),
      },
      { title: PASTE, body: PASTE_BODY },
      { title: LOGIN, body: LOGIN_BODY },
    ],
    link: {
      label: text("BPIM2の設定を開く", "Open BPIM2 settings", "開啟 BPIM2 設定", "BPIM2 설정 열기"),
      href: "/settings",
    },
    note: text(
      "Client IDとSecretを求められたら、BPIM2の設定の「MCP接続 (OAuth)」で発行できます。",
      "If your app asks for a Client ID and Secret, issue them under MCP connection (OAuth) in BPIM2 settings.",
      "若要求輸入 Client ID 與 Secret，可在 BPIM2 設定的「MCP 連接 (OAuth)」中發行。",
      "Client ID와 Secret을 요구하면 BPIM2 설정의 MCP 연결(OAuth)에서 발급할 수 있습니다.",
    ),
  },
];

export const CONNECT_TEXT = {
  apps: text("使っているAI", "Your AI app", "使用的 AI", "사용 중인 AI"),
  copyUrl: text("URLをコピー", "Copy URL", "複製網址", "URL 복사"),
  copyCommand: text("コマンドをコピー", "Copy command", "複製指令", "명령어 복사"),
};
