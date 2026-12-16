import type { ProfileLink } from "@/types/users/profileSettings";
import type { GalleryExternalItem } from "@/types/users/gallery";
import { PROFILE_LINK_RULES } from "@/constants/profile/settings";
import {
  parseNoteFeed,
  parseYoutubeChannelId,
  parseYoutubeFeed,
} from "./parse";

const FEED_TTL_MS = 60 * 60 * 1000;
const FAILED_TTL_MS = 10 * 60 * 1000;
const CHANNEL_TTL_MS = 24 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 5000;
const ITEMS_PER_FEED = 12;
const CACHE_MAX = 2000;

type Entry<T> = { value: T; expiresAt: number };

/** 単一プロセスで動くので、プロセス内に覚えておく。外部サイトへの問い合わせを 1 時間に 1 回へ抑える */
class TtlCache<T> {
  private map = new Map<string, Entry<T>>();
  get(key: string) {
    const hit = this.map.get(key);
    if (!hit) return undefined;
    if (hit.expiresAt < Date.now()) {
      this.map.delete(key);
      return undefined;
    }
    return hit.value;
  }
  set(key: string, value: T, ttl: number) {
    if (this.map.size >= CACHE_MAX) {
      const oldest = this.map.keys().next().value;
      if (oldest !== undefined) this.map.delete(oldest);
    }
    this.map.set(key, { value, expiresAt: Date.now() + ttl });
  }
}

const feedCache = new TtlCache<GalleryExternalItem[]>();
const channelCache = new TtlCache<string | null>();

const fetchText = async (url: string): Promise<string> => {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { "User-Agent": "Mozilla/5.0 (compatible; BPIM2)" },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.text();
};

const youtubeChannelId = async (handle: string) => {
  const cached = channelCache.get(handle);
  if (cached !== undefined) return cached;
  const id = parseYoutubeChannelId(
    await fetchText(`https://www.youtube.com/@${encodeURIComponent(handle)}`),
  );
  channelCache.set(handle, id, id ? CHANNEL_TTL_MS : FAILED_TTL_MS);
  return id;
};

const loadFeed = async (link: ProfileLink): Promise<GalleryExternalItem[]> => {
  if (link.kind === "youtube") {
    const channelId = await youtubeChannelId(link.value);
    if (!channelId) return [];
    return parseYoutubeFeed(
      await fetchText(
        `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`,
      ),
    );
  }
  if (link.kind === "note") {
    return parseNoteFeed(
      await fetchText(`https://note.com/${encodeURIComponent(link.value)}/rss`),
    );
  }
  return [];
};

/**
 * プロフィールのリンク（YouTube・note）から新しい動画・記事を拾う。取れなかったリンクは空として扱う
 *
 * @param links - プロフィールのリンク。x など対象外の種類は無視する
 */
export async function fetchExternalGalleryItems(
  links: ProfileLink[],
): Promise<GalleryExternalItem[]> {
  const targets = links.filter(
    (l) =>
      (l.kind === "youtube" || l.kind === "note") &&
      PROFILE_LINK_RULES[l.kind].pattern.test(l.value),
  );
  const lists = await Promise.all(
    targets.map(async (link) => {
      const key = `${link.kind}:${link.value.toLowerCase()}`;
      const cached = feedCache.get(key);
      if (cached) return cached;
      try {
        const items = (await loadFeed(link)).slice(0, ITEMS_PER_FEED);
        feedCache.set(key, items, FEED_TTL_MS);
        return items;
      } catch (e) {
        console.warn("[externalFeeds]", key, e);
        feedCache.set(key, [], FAILED_TTL_MS);
        return [];
      }
    }),
  );
  return lists.flat();
}
