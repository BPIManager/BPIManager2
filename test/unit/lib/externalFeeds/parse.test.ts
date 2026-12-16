import { describe, expect, it } from "vitest";
import {
  parseNoteFeed,
  parseYoutubeChannelId,
  parseYoutubeFeed,
} from "@/lib/externalFeeds/parse";

const youtubeXml = `<?xml version="1.0"?>
<feed>
 <entry>
  <id>yt:video:_0X47Y4kVTE</id>
  <yt:videoId>_0X47Y4kVTE</yt:videoId>
  <title>皆伝 &amp; 冥 ANOTHER</title>
  <published>2026-12-15T17:00:21+00:00</published>
  <media:group>
   <media:thumbnail url="https://i4.ytimg.com/vi/_0X47Y4kVTE/hqdefault.jpg" width="480" height="360"/>
  </media:group>
 </entry>
 <entry>
  <yt:videoId>bad id!</yt:videoId>
  <published>2026-12-14T00:00:00+00:00</published>
 </entry>
</feed>`;

const noteXml = `<rss><channel>
<link>https://note.com/info</link>
<item>
  <title>練習のまとめ</title>
  <media:thumbnail>https://assets.st-note.com/a.png?width=800</media:thumbnail>
  <description><![CDATA[<p>本文</p>]]></description>
  <pubDate>Wed, 16 Dec 2026 11:00:00 +0900</pubDate>
  <link>https://note.com/info/n/na64bd51efdf9</link>
</item>
<item>
  <title><![CDATA[見出し画像なし]]></title>
  <note:creatorImage>https://assets.st-note.com/p.png?fit=bounds&amp;width=330</note:creatorImage>
  <pubDate>Tue, 15 Dec 2026 11:00:00 +0900</pubDate>
  <link>https://note.com/info/n/nb</link>
</item>
<item>
  <title>外のリンク</title>
  <pubDate>Tue, 15 Dec 2026 11:00:00 +0900</pubDate>
  <link>javascript:alert(1)</link>
</item>
</channel></rss>`;

describe("parseYoutubeFeed", () => {
  it("動画 ID・題名・公開日を取り出し、黒帯の無いサムネイルを使う", () => {
    expect(parseYoutubeFeed(youtubeXml)).toEqual([
      {
        id: "youtube:_0X47Y4kVTE",
        kind: "video",
        href: "https://www.youtube.com/watch?v=_0X47Y4kVTE",
        thumbnail: "https://i.ytimg.com/vi/_0X47Y4kVTE/mqdefault.jpg",
        avatar: null,
        videoId: "_0X47Y4kVTE",
        title: "皆伝 & 冥 ANOTHER",
        createdAt: "2026-12-15T17:00:21.000Z",
      },
    ]);
  });
});

describe("parseNoteFeed", () => {
  it("記事を取り出し、note 以外のリンクは捨てる", () => {
    const items = parseNoteFeed(noteXml);
    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({
      id: "note:https://note.com/info/n/na64bd51efdf9",
      kind: "article",
      href: "https://note.com/info/n/na64bd51efdf9",
      thumbnail: "https://assets.st-note.com/a.png?width=800",
      avatar: null,
      videoId: null,
      title: "練習のまとめ",
      createdAt: "2026-12-16T02:00:00.000Z",
    });
    expect(items[1].thumbnail).toBeNull();
    expect(items[1].avatar).toBe(
      "https://assets.st-note.com/p.png?fit=bounds&width=330",
    );
    expect(items[1].title).toBe("見出し画像なし");
  });
});

describe("parseYoutubeChannelId", () => {
  it("RSS のリンクから channel_id を拾う", () => {
    expect(
      parseYoutubeChannelId(
        '<link rel="alternate" type="application/rss+xml" title="RSS" href="https://www.youtube.com/feeds/videos.xml?channel_id=UCBR8-60-B28hp2BmDPdntcQ">',
      ),
    ).toBe("UCBR8-60-B28hp2BmDPdntcQ");
    expect(parseYoutubeChannelId("<html></html>")).toBeNull();
  });
});
