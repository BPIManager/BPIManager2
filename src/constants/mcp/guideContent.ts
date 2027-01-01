import type { Locale } from "@/lib/i18n/translations";

type Text = Record<Locale, string>;
const text = (ja: string, en: string, zhTW: string, ko: string): Text => ({ ja, en, "zh-TW": zhTW, ko });

export interface ToolGuide {
  /** MCP のツール名 */
  tool: string;
  title: Text;
  /** そのままコピーして AI に送れる頼み方 */
  prompt: Text;
}

export interface ToolGroup {
  id: string;
  title: Text;
  tools: ToolGuide[];
}

export interface RecipeGuide {
  title: Text;
  prompt: Text;
  /** AI が順に使うツール */
  tools: string[];
}

export const GUIDE_TEXT = {
  title: text("BPIM2をAIにつなぐ", "Connect BPIM2 to your AI", "將 BPIM2 連接到 AI", "BPIM2를 AI에 연결하기"),
  lead: text(
    "登録すると、自分のスコアや譜面のことをAIに聞けます。",
    "Once connected, you can ask your AI about your scores and charts.",
    "連接後，就能向 AI 詢問自己的分數與譜面。",
    "연결하면 내 스코어와 채보에 대해 AI에게 물어볼 수 있습니다.",
  ),
  promptsTitle: text("AIへのプロンプト例", "Example prompts", "AI 提示詞範例", "AI 프롬프트 예시"),
  advancedTitle: text("Advanced", "Advanced", "Advanced", "Advanced"),
  advancedLead: text("使えるスキルの一覧", "List of available skills", "可用技能一覽", "사용할 수 있는 스킬 목록"),
  placeholderNote: text(
    "文章を押すとコピーできます。「○○」は、曲名や相手の名前に書き換えてください。",
    "Click a prompt to copy it. Replace ○○ with a song title or player name.",
    "點擊文字即可複製。請將「○○」改成曲名或對方名稱。",
    "문장을 누르면 복사됩니다. ○○는 곡명이나 상대 이름으로 바꿔 주세요.",
  ),
  recipesTitle: text("応用編", "Combining features", "進階應用", "응용편"),
  recipesLead: text(
    "いくつかの機能を組み合わせた頼み方です。",
    "These combine several features.",
    "組合多項功能的問法。",
    "여러 기능을 조합한 요청입니다.",
  ),
  privacyTitle: text("AIから見られるスコア", "Scores your AI can see", "AI 可查看的分數", "AI가 볼 수 있는 스코어"),
  privacy: text(
    "自分のスコア、公開しているユーザーのスコア、あなたのフォローを承認した非公開ユーザーのスコアです。それ以外の非公開ユーザーのスコアは見られません。",
    "Your own scores, scores of public users, and scores of private users who approved your follow request. Scores of other private users stay hidden.",
    "自己的分數、公開使用者的分數，以及已核准你追蹤的非公開使用者的分數。無法查看其他非公開使用者的分數。",
    "내 스코어, 공개 사용자의 스코어, 내 팔로우를 승인한 비공개 사용자의 스코어입니다. 그 외 비공개 사용자의 스코어는 볼 수 없습니다.",
  ),
  copy: text("コピー", "Copy", "複製", "복사"),
  copied: text("コピーしました", "Copied", "已複製", "복사했습니다"),
  copyFailed: text("コピーできませんでした", "Could not copy", "無法複製", "복사하지 못했습니다"),
};

export const TOOL_GROUPS: ToolGroup[] = [
  {
    id: "self",
    title: text("自分のスコア", "Your scores", "自己的分數", "내 스코어"),
    tools: [
      {
        tool: "get_my_dashboard",
        title: text("伸びと得意・苦手をまとめて見る", "See your progress at a glance", "一覽成長與擅長、不擅長", "성장과 강약점을 한눈에 보기"),
        prompt: text(
          "最近1か月の総合BPIの伸びと、次に伸ばすとよさそうな曲を教えて",
          "How has my total BPI changed over the last month, and which songs should I work on next?",
          "告訴我最近一個月總合 BPI 的成長，以及接下來適合加強的歌曲",
          "최근 한 달간 종합 BPI가 얼마나 올랐는지, 다음에 올리면 좋을 곡도 알려줘",
        ),
      },
      {
        tool: "get_my_scores",
        title: text("条件を付けてスコアを探す", "Find scores by condition", "依條件搜尋分數", "조건으로 스코어 찾기"),
        prompt: text(
          "ノーツ数2000以上の曲で、自分のBPIが低い順に10曲教えて",
          "List my 10 lowest-BPI songs with 2000 or more notes",
          "列出物量 2000 以上、我的 BPI 最低的 10 首歌",
          "노트 수 2000 이상인 곡 중 내 BPI가 낮은 순으로 10곡 알려줘",
        ),
      },
      {
        tool: "get_my_weakness",
        title: text("得意・苦手な譜面の傾向を知る", "Find your strengths and weaknesses", "了解擅長與不擅長的譜面傾向", "잘하는 채보와 못하는 채보 경향 알기"),
        prompt: text(
          "自分が苦手な譜面の傾向を教えて",
          "What kinds of charts am I weak at?",
          "告訴我不擅長哪種傾向的譜面",
          "내가 약한 채보 경향을 알려줘",
        ),
      },
      {
        tool: "update_my_score",
        title: text("スコアを記録する", "Record a score", "記錄分數", "스코어 기록하기"),
        prompt: text(
          "『○○』のANOTHERを、EXスコア3000、HARD CLEARで更新して",
          "Update ○○ ANOTHER to EX score 3000 with HARD CLEAR",
          "將『○○』ANOTHER 更新為 EX 分數 3000、HARD CLEAR",
          "『○○』 ANOTHER를 EX 스코어 3000, HARD CLEAR로 업데이트해줘",
        ),
      },
    ],
  },
  {
    id: "others",
    title: text("ほかの人と比べる", "Compare with others", "與他人比較", "다른 사람과 비교"),
    tools: [
      {
        tool: "compare_scores",
        title: text("5件までの相手とまとめて比べる", "Compare with up to five targets", "同時與最多 5 個對象比較", "최대 5개 대상과 한꺼번에 비교"),
        prompt: text(
          "アリーナA2の平均に勝っている☆12を、差が大きい順に教えて",
          "Which level 12 songs am I ahead of the arena A2 average on? Sort by the largest lead",
          "依差距由大到小，列出我贏過 Arena A2 平均的 ☆12",
          "아레나 A2 평균을 이기고 있는 ☆12를 차이가 큰 순으로 알려줘",
        ),
      },
      {
        tool: "get_song_rivals",
        title: text("1曲をライバル全員と比べる", "Compare one song with all rivals", "單曲與所有勁敵比較", "한 곡을 모든 라이벌과 비교"),
        prompt: text(
          "『○○』のANOTHERで、自分はライバルの中で何位？",
          "Where do I rank among my rivals on ○○ ANOTHER?",
          "在『○○』ANOTHER 中，我在勁敵裡排第幾？",
          "『○○』 ANOTHER에서 나는 라이벌 중 몇 위야?",
        ),
      },
      {
        tool: "search_users",
        title: text("ユーザーを探す", "Find a user", "搜尋使用者", "사용자 찾기"),
        prompt: text(
          "DJ NAMEが「○○」の人をBPIM2で探して",
          "Find the player with the DJ NAME ○○ on BPIM2",
          "在 BPIM2 搜尋 DJ NAME 為「○○」的玩家",
          "DJ NAME이 ○○인 사람을 BPIM2에서 찾아줘",
        ),
      },
      {
        tool: "get_user_scores",
        title: text("ほかの人のスコアを見る", "See another player's scores", "查看他人分數", "다른 사람의 스코어 보기"),
        prompt: text(
          "○○さんのBPIが高い曲を10曲教えて",
          "List the 10 highest-BPI songs of ○○",
          "列出 ○○ 的 BPI 最高的 10 首歌",
          "○○ 님의 BPI가 높은 곡을 10곡 알려줘",
        ),
      },
      {
        tool: "get_my_follows",
        title: text("フォロー中の人を一覧で見る", "List the people you follow", "查看追蹤名單", "팔로우 중인 사람 목록 보기"),
        prompt: text(
          "フォロー中の人を、総合BPIが高い順に並べて",
          "Sort the people I follow by total BPI",
          "將我追蹤的人依總合 BPI 由高到低排列",
          "팔로우 중인 사람을 종합 BPI가 높은 순으로 정렬해줘",
        ),
      },
    ],
  },
  {
    id: "charts",
    title: text("曲と譜面", "Songs and charts", "歌曲與譜面", "곡과 채보"),
    tools: [
      {
        tool: "search_songs",
        title: text("曲を探す", "Find a song", "搜尋歌曲", "곡 찾기"),
        prompt: text(
          "「○○」が曲名に入る☆12を教えて",
          "Which level 12 songs have ○○ in the title?",
          "列出曲名包含「○○」的 ☆12",
          "곡명에 ○○가 들어가는 ☆12를 알려줘",
        ),
      },
      {
        tool: "analyze_chart",
        title: text("譜面の特徴と難所を知る", "See what makes a chart hard", "了解譜面特徵與難點", "채보의 특징과 어려운 구간 알기"),
        prompt: text(
          "『○○』のANOTHERは、どんな譜面でどこが難しい？",
          "What is ○○ ANOTHER like, and where is it hard?",
          "『○○』ANOTHER 是什麼樣的譜面？難點在哪裡？",
          "『○○』 ANOTHER는 어떤 채보이고 어디가 어려워?",
        ),
      },
      {
        tool: "recommend_practice",
        title: text("練習になる曲を探す", "Find practice songs", "尋找練習曲", "연습곡 찾기"),
        prompt: text(
          "縦連の練習になる☆11を教えて",
          "Recommend level 11 songs for practicing jacks",
          "推薦適合練習縱連的 ☆11",
          "연타(축) 연습이 되는 ☆11을 알려줘",
        ),
      },
    ],
  },
  {
    id: "options",
    title: text("当たり配置", "Good patterns", "好配置", "좋은 배치"),
    tools: [
      {
        tool: "get_play_options",
        title: text("曲ごとのおすすめオプション", "Best option for a song", "各曲推薦選項", "곡별 추천 옵션"),
        prompt: text(
          "『○○』のANOTHERのおすすめオプションを、理由付きで教えて",
          "Which option is best for ○○ ANOTHER, and why?",
          "告訴我『○○』ANOTHER 的推薦選項與理由",
          "『○○』 ANOTHER의 추천 옵션을 이유와 함께 알려줘",
        ),
      },
      {
        tool: "find_songs_by_option",
        title: text("オプションに合う曲を探す", "Songs that suit an option", "尋找適合某選項的歌曲", "옵션에 맞는 곡 찾기"),
        prompt: text(
          "R乱がおすすめの☆12を、理由付きで教えて",
          "Which level 12 songs suit R-RANDOM, and why?",
          "列出推薦使用 R-RANDOM 的 ☆12 與理由",
          "R-RANDOM을 추천하는 ☆12를 이유와 함께 알려줘",
        ),
      },
      {
        tool: "get_hit_patterns",
        title: text("当たり配置と見分け方", "Good patterns and how to spot them", "好配置與辨識方法", "좋은 배치와 구별법"),
        prompt: text(
          "1Pで『○○』のANOTHERをやるときの、当たり配置と見分け方を教えて",
          "I play on 1P. What are the good RANDOM patterns for ○○ ANOTHER, and how do I spot them?",
          "我在 1P 玩『○○』ANOTHER，告訴我好配置與辨識方法",
          "1P로 『○○』 ANOTHER를 할 때 좋은 배치와 구별법을 알려줘",
        ),
      },
      {
        tool: "show_chart_image",
        title: text("当たりと外れを画像で見比べる", "Compare patterns as images", "以圖片比較好壞配置", "좋은 배치와 나쁜 배치를 이미지로 비교"),
        prompt: text(
          "1Pで、『○○』のANOTHERの当たりと外れの配置を画像で見せて",
          "I play on 1P. Show me good and bad patterns for ○○ ANOTHER as an image",
          "我在 1P，請用圖片顯示『○○』ANOTHER 的好配置與壞配置",
          "1P 기준으로 『○○』 ANOTHER의 좋은 배치와 나쁜 배치를 이미지로 보여줘",
        ),
      },
      {
        tool: "get_chart_notes",
        title: text("小節ごとのノーツを調べる", "Look up notes by measure", "查詢各小節的音符", "마디별 노트 알아보기"),
        prompt: text(
          "1Pで、『○○』のANOTHERの10〜12小節目の配置を説明して",
          "I play on 1P. Explain the notes in measures 10 to 12 of ○○ ANOTHER",
          "我在 1P，請說明『○○』ANOTHER 第 10 到 12 小節的配置",
          "1P 기준으로 『○○』 ANOTHER의 10~12마디 배치를 설명해줘",
        ),
      },
    ],
  },
];

export const RECIPES: RecipeGuide[] = [
  {
    title: text("アリーナの対戦相手に刺さる曲を選ぶ", "Pick songs to beat arena opponents", "挑選能贏過 Arena 對手的歌曲", "아레나 상대에게 통하는 곡 고르기"),
    prompt: text(
      "アリーナでDJ ○○、DJ ○○、DJ ○○と当たった。全員に刺さりそうな曲を5曲、おすすめのオプション付きで教えて",
      "I matched with DJ ○○, DJ ○○ and DJ ○○ in the arena. Give me 5 songs I can beat all of them on, with the best option for each",
      "我在 Arena 遇到 DJ ○○、DJ ○○、DJ ○○。請推薦 5 首能贏過所有人的歌曲，並附上推薦選項",
      "아레나에서 DJ ○○, DJ ○○, DJ ○○와 만났어. 모두에게 통할 만한 곡 5곡을 추천 옵션과 함께 알려줘",
    ),
    tools: ["compare_scores", "get_play_options"],
  },
  {
    title: text("苦手をつぶす練習メニューを作る", "Build a practice plan for your weak points", "制定克服弱點的練習菜單", "약점을 보완하는 연습 메뉴 만들기"),
    prompt: text(
      "自分の苦手な傾向を調べて、それを克服するための☆11と☆12の練習曲を3曲ずつ、注目する難所も付けて教えて",
      "Find my weak points, then suggest three level 11 and three level 12 songs to fix them, and tell me which sections to focus on",
      "找出我不擅長的傾向，並推薦 ☆11、☆12 各 3 首練習曲，附上需要注意的難點",
      "내 약한 경향을 찾고, 극복하기 위한 ☆11과 ☆12 연습곡을 3곡씩 주목할 어려운 구간과 함께 알려줘",
    ),
    tools: ["get_my_weakness", "recommend_practice", "analyze_chart"],
  },
  {
    title: text("ライバルを抜く曲を決めて当たり待ちする", "Overtake a rival with good patterns", "挑選超越勁敵的歌曲並等待好配置", "라이벌을 넘을 곡을 정하고 좋은 배치 노리기"),
    prompt: text(
      "○○さんにあと少しで勝てそうな☆12を3曲選んで、1Pでの当たり配置と見分け方を画像付きで教えて",
      "Pick three level 12 songs where I am just behind ○○, and show me the good 1P patterns and how to spot them, with images",
      "挑選 3 首我快要贏過 ○○ 的 ☆12，並以圖片說明 1P 的好配置與辨識方法",
      "○○ 님을 조금만 더 하면 이길 수 있는 ☆12를 3곡 골라, 1P 기준 좋은 배치와 구별법을 이미지로 알려줘",
    ),
    tools: ["search_users", "compare_scores", "get_hit_patterns", "show_chart_image"],
  },
  {
    title: text("前作の自分を追い抜く", "Beat your scores from the last version", "超越前作的自己", "전작의 나를 넘어서기"),
    prompt: text(
      "前作の自分にまだ負けている曲を、ライバルの平均との差も並べて10曲教えて。共通する譜面の特徴もまとめて",
      "List 10 songs where I am still behind my scores from the previous version, along with the gap to my rivals' average. Summarize what the charts have in common",
      "列出 10 首我仍輸給前作自己的歌曲，並附上與勁敵平均的差距，再整理這些譜面的共同特徵",
      "전작의 나에게 아직 지고 있는 곡 10곡을 라이벌 평균과의 차이와 함께 알려줘. 채보의 공통된 특징도 정리해줘",
    ),
    tools: ["compare_scores", "analyze_chart"],
  },
  {
    title: text("リザルトの写真からスコアを記録する", "Record scores from a result photo", "從結算畫面照片記錄分數", "리절트 사진으로 스코어 기록하기"),
    prompt: text(
      "（リザルト画面の写真を付けて）この曲のスコアとクリアランプを読み取って、内容を確認させてから更新して",
      "(Attach a photo of the result screen) Read the score and clear lamp, show me what you read, then update it",
      "（附上結算畫面照片）讀取這首歌的分數與通關燈，讓我確認後再更新",
      "(리절트 화면 사진을 첨부하고) 이 곡의 스코어와 클리어 램프를 읽고, 내용을 확인받은 뒤 업데이트해줘",
    ),
    tools: ["search_songs", "update_my_score"],
  },
];
