import type { GetServerSideProps } from "next";

// 参照先は特定コミットに固定する。main 追従だと参照先リポジトリが侵害された場合に未検証のコードを配信してしまうため。
// 更新時はこの SHA を明示的に書き換える。
const BOOKMARKLET_SOURCE_COMMIT = "4bed7f19317d5b1c98037b60eac8b5b72f71d6c1";

const FETCH_TIMEOUT_MS = 5000;
// 参照先はコミット固定で中身が不変なので、取得できた本文はプロセス内に保持する
let cachedScript: string | null = null;

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Content-Type", "application/javascript");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return { props: {} };
  }

  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");

  try {
    if (cachedScript === null) {
      const script = await fetch(
        `https://raw.githubusercontent.com/BPIManager/IIDX-Scraping-Bookmarklet/${BOOKMARKLET_SOURCE_COMMIT}/dist/bookmarklet.min.js`,
        { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
      );
      if (!script.ok) {
        console.error("bookmarklet source fetch failed:", script.status);
        res.setHeader("Cache-Control", "no-store");
        res.statusCode = 502;
        res.end();
        return { props: {} };
      }
      cachedScript = await script.text();
    }
    res.write(cachedScript);
    res.end();
  } catch (error: unknown) {
    console.error("bookmarklet source fetch error:", error);
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = 502;
    res.end();
  }

  return { props: {} };
};

export default function BookmarkletPage() {
  return null;
}
