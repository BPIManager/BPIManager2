import type { GalleryExternalItem } from "@/types/users/gallery";

const decode = (s: string) =>
  s
    .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();

const tag = (block: string, name: string) => {
  const m = block.match(
    new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`),
  );
  return m ? decode(m[1]) : null;
};

const blocks = (xml: string, name: string) =>
  [...xml.matchAll(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "g"))].map(
    (m) => m[1],
  );

const isoOrNull = (s: string | null) => {
  const d = s ? new Date(s) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toISOString() : null;
};

const httpsOrNull = (s: string | null) =>
  s && /^https:\/\//.test(s) ? s : null;

/**
 * YouTube のチャンネルの Atom フィードから動画を取り出す
 *
 * @param xml - https://www.youtube.com/feeds/videos.xml?channel_id=... の本文
 */
export const parseYoutubeFeed = (xml: string): GalleryExternalItem[] =>
  blocks(xml, "entry").flatMap((entry) => {
    const videoId = tag(entry, "yt:videoId");
    const createdAt = isoOrNull(tag(entry, "published"));
    if (!videoId || !/^[\w-]{6,20}$/.test(videoId) || !createdAt) return [];
    return [
      {
        id: `youtube:${videoId}`,
        kind: "video" as const,
        href: `https://www.youtube.com/watch?v=${videoId}`,
        // 16:9 の版。hqdefault は上下に黒帯が入る
        thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
        avatar: null,
        videoId,
        title: tag(entry, "title") ?? "",
        createdAt,
      },
    ];
  });

/**
 * note のユーザーの RSS から記事を取り出す
 *
 * @param xml - https://note.com/{id}/rss の本文
 */
export const parseNoteFeed = (xml: string): GalleryExternalItem[] =>
  blocks(xml, "item").flatMap((item) => {
    const href = httpsOrNull(tag(item, "link"));
    const createdAt = isoOrNull(tag(item, "pubDate"));
    if (!href || !href.startsWith("https://note.com/") || !createdAt) return [];
    return [
      {
        id: `note:${href}`,
        kind: "article" as const,
        href,
        thumbnail: httpsOrNull(tag(item, "media:thumbnail")),
        avatar: httpsOrNull(tag(item, "note:creatorImage")),
        videoId: null,
        title: tag(item, "title") ?? "",
        createdAt,
      },
    ];
  });

/** チャンネルのページから channel_id（UC から始まる 24 文字）を拾う */
export const parseYoutubeChannelId = (html: string): string | null =>
  html.match(/feeds\/videos\.xml\?channel_id=(UC[\w-]{22})/)?.[1] ??
  html.match(/"externalId":"(UC[\w-]{22})"/)?.[1] ??
  null;
