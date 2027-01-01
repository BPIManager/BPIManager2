import type { Locale } from "@/lib/i18n/translations";

type Text = Record<Locale, string>;
const text = (ja: string, en: string, zhTW: string, ko: string): Text => ({ ja, en, "zh-TW": zhTW, ko });

/** MCP のツール名と、できること。並びは頼み方の例（guideContent.ts の TOOL_GROUPS）と同じ */
export const TOOL_REFERENCE: { tool: string; description: Text }[] = [
  {
    tool: "get_my_dashboard",
    description: text(
      "総合BPIと日ごとの推移、得意曲、苦手曲、ライバルと僅差の曲をまとめて取得する",
      "Get your total BPI with its daily history, plus your best songs, weakest songs and close races with rivals",
      "一次取得總合 BPI 與每日變化、擅長曲、不擅長曲，以及與勁敵差距很小的歌曲",
      "종합 BPI와 일별 추이, 잘하는 곡, 못하는 곡, 라이벌과 근소한 차이인 곡을 한 번에 가져오기",
    ),
  },
  {
    tool: "get_my_scores",
    description: text(
      "自分のスコア一覧を取得する。バージョン、クリアランプ、BPI、BPM、ノーツ数、曲名、日付などで絞り込みと並び替えができる",
      "List your scores. Filter and sort by version, clear lamp, BPI, BPM, notes, title, date and more",
      "取得自己的分數列表，可依版本、通關燈、BPI、BPM、物量、曲名、日期等篩選與排序",
      "내 스코어 목록 가져오기. 버전, 클리어 램프, BPI, BPM, 노트 수, 곡명, 날짜 등으로 필터와 정렬 가능",
    ),
  },
  {
    tool: "get_my_weakness",
    description: text(
      "☆12のスコアから、縦連や皿などの要素ごとの得意・苦手と総合BPI、順位を取得する",
      "From your level 12 scores, get strengths and weaknesses by element such as jacks or scratches, with total BPI and rank",
      "根據 ☆12 分數，取得縱連、皿等各要素的擅長與不擅長、總合 BPI 與排名",
      "☆12 스코어를 바탕으로 연타, 스크래치 등 요소별 강약점과 종합 BPI, 순위 가져오기",
    ),
  },
  {
    tool: "update_my_score",
    description: text(
      "自分のスコアとクリアランプを更新する。自己ベストを上回るときだけ反映する",
      "Update your score and clear lamp. Applied only when it beats your personal best",
      "更新自己的分數與通關燈，僅在超過個人最佳時生效",
      "내 스코어와 클리어 램프 업데이트. 자기 최고 기록을 넘을 때만 반영",
    ),
  },
  {
    tool: "compare_scores",
    description: text(
      "DJ NAMEの相手、BPIM2のユーザー、アリーナランクの平均、過去の自分などと、5件まで同時に比べる",
      "Compare with up to five targets at once: players by DJ NAME, BPIM2 users, arena rank averages, your past scores and more",
      "同時與最多 5 個對象比較，例如以 DJ NAME 指定的玩家、BPIM2 使用者、Arena 段位平均、過去的自己",
      "DJ NAME으로 지정한 상대, BPIM2 사용자, 아레나 랭크 평균, 과거의 나 등 최대 5개와 동시에 비교",
    ),
  },
  {
    tool: "get_song_rivals",
    description: text(
      "1曲について、自分とフォロー中のライバル全員のスコアを取得する",
      "Get the scores of you and every rival you follow on one song",
      "取得單曲中自己與所有追蹤勁敵的分數",
      "한 곡에 대해 나와 팔로우 중인 모든 라이벌의 스코어 가져오기",
    ),
  },
  {
    tool: "search_users",
    description: text(
      "ユーザー名、IIDX ID、DJ NAME、アリーナランクで、公開しているユーザーを探す",
      "Find public users by user name, IIDX ID, DJ NAME or arena rank",
      "以使用者名稱、IIDX ID、DJ NAME、Arena 段位搜尋公開使用者",
      "사용자 이름, IIDX ID, DJ NAME, 아레나 랭크로 공개 사용자 찾기",
    ),
  },
  {
    tool: "get_user_scores",
    description: text(
      "指定したユーザーのスコア一覧を取得する",
      "List the scores of a given user",
      "取得指定使用者的分數列表",
      "지정한 사용자의 스코어 목록 가져오기",
    ),
  },
  {
    tool: "get_my_follows",
    description: text(
      "フォロー中のユーザーの一覧を取得する",
      "List the users you follow",
      "取得追蹤中的使用者列表",
      "팔로우 중인 사용자 목록 가져오기",
    ),
  },
  {
    tool: "search_songs",
    description: text(
      "曲名、難易度、レベルで曲を探す",
      "Find songs by title, difficulty and level",
      "以曲名、難度、等級搜尋歌曲",
      "곡명, 난이도, 레벨로 곡 찾기",
    ),
  },
  {
    tool: "analyze_chart",
    description: text(
      "1譜面について、皿、縦連、同時押しなどの要素の強さと、難しい小節を取得する",
      "For one chart, get how strong elements such as scratches, jacks and chords are, and the hardest measures",
      "取得單一譜面中皿、縱連、同時押等要素的強度與困難小節",
      "한 채보에 대해 스크래치, 연타, 동시치기 등 요소의 강도와 어려운 마디 가져오기",
    ),
  },
  {
    tool: "recommend_practice",
    description: text(
      "縦連や皿など、練習したい要素が強い譜面を☆10〜12から取得する",
      "Get level 10 to 12 charts that are strong in the element you want to practice",
      "從 ☆10〜12 取得想練習的要素（縱連、皿等）較強的譜面",
      "연타, 스크래치 등 연습하고 싶은 요소가 강한 채보를 ☆10~12에서 가져오기",
    ),
  },
  {
    tool: "get_play_options",
    description: text(
      "1譜面について、おすすめの配置オプションと、理由になる数字や譜面の形を取得する",
      "For one chart, get the recommended option with the numbers and note shapes behind it",
      "取得單一譜面的推薦選項，以及作為理由的數據與譜面形狀",
      "한 채보의 추천 배치 옵션과 그 이유가 되는 수치, 채보 형태 가져오기",
    ),
  },
  {
    tool: "find_songs_by_option",
    description: text(
      "R乱、ランダム、スパ乱などのオプションを指定して、それがおすすめの☆11と☆12を取得する",
      "Get level 11 and 12 songs that suit a given option such as R-RANDOM, RANDOM or S-RANDOM",
      "指定 R-RANDOM、RANDOM、S-RANDOM 等選項，取得適合的 ☆11 與 ☆12",
      "R-RANDOM, RANDOM, S-RANDOM 등 옵션을 지정해 추천되는 ☆11과 ☆12 가져오기",
    ),
  },
  {
    tool: "get_hit_patterns",
    description: text(
      "1譜面について、ランダムの当たり配置の上位と見分け方、判別できる小節を取得する",
      "For one chart, get the top RANDOM patterns, how to spot them, and the measures where you can tell",
      "取得單一譜面 RANDOM 好配置的前幾名、辨識方法與可判別的小節",
      "한 채보에 대해 RANDOM의 좋은 배치 상위와 구별법, 판별할 수 있는 마디 가져오기",
    ),
  },
  {
    tool: "show_chart_image",
    description: text(
      "指定した小節の譜面を画像で表示する。正規と当たり配置を並べて比べられる",
      "Show the given measures as an image, with the original and good patterns side by side",
      "以圖片顯示指定小節的譜面，可將正規與好配置並排比較",
      "지정한 마디의 채보를 이미지로 표시. 정규와 좋은 배치를 나란히 비교 가능",
    ),
  },
  {
    tool: "get_chart_notes",
    description: text(
      "指定した小節のノーツを、正規または指定した配置で取得する",
      "Get the notes of the given measures, in the original or a chosen pattern",
      "取得指定小節的音符，可選正規或指定配置",
      "지정한 마디의 노트를 정규 또는 지정한 배치로 가져오기",
    ),
  },
];
