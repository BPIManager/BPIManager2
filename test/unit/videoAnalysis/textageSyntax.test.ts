import { describe, expect, it } from "vitest";
import { decodeSharp } from "@/lib/videoAnalysis/chart/sharp";
import { parseChart } from "@/lib/videoAnalysis/chart/parse";

/** textage のページの書き方を、小さな作り物で確かめる */
const page = (body: string) => `<html><body><script type="text/javascript"><!--
${body}
hd();w("<table>");
for(x=2;x<=measure;x+=4){if(x==70)b(74);}
//--></script></body></html>`;

describe("圧縮形式（#）", () => {
  it("O は 1 文字で 2 か所の鍵盤番号を詰める（4/4 の小節で 8 区切り）", () => {
    // "J" = 9 = 鍵盤 1 と 1 → 位置 0 と 16 に鍵盤 1。"A" は 0（なし）
    expect(decodeSharp("#OJAAA", 384)).toEqual([
      [0, 1],
      [16, 1],
    ]);
  });
  it("- のあとは皿（1 文字 6 か所、上位ビットから）、_ のあとは皿の位置の一覧", () => {
    // "g" = 32 = 先頭のビットだけ → 位置 0、"I" = 8 → 3 か所目（48 × 2 = 96 → 32）
    expect(decodeSharp("#-OgA", 384)).toEqual([[0, 0]]);
    expect(decodeSharp("#-OIA", 384)).toEqual([[32, 0]]);
    expect(decodeSharp("#_AA", 384)).toEqual([[0, 0]]);
  });
});

describe("ページの書き方", () => {
  it("CN（始点と終点で 2 ノーツ）、c1 の参照、c1=[] で空にする、まとめての代入", () => {
    const html = page(`title="T";bpm="120";measure=3;gap--;
if(k){notes=4;
c1[1]=[[1,0,64]];
c1[2]=c1[3]=[[2,0,64]];
if(a){notes=4;c1=[];
c1[1]=[[3,0,64]];
c1[2]=c1[1];
}
}`);
    expect(parseChart(html, "HYPER").notes.map((n) => [n.measure, n.lane])).toEqual([
      [1, 1],
      [1, 1],
      [2, 2],
      [2, 2],
      [3, 2],
      [3, 2],
    ]);
    expect(parseChart(html, "ANOTHER").notes.map((n) => [n.measure, n.lane])).toEqual([
      [1, 3],
      [1, 3],
      [2, 3],
      [2, 3],
    ]);
  });

  it("LNDEF と for 文の小節長、BPM の変わり目（tc）", () => {
    const html = page(`title="T";bpm="120〜240";measure=3;LNDEF=288;gap--;
for(i=2;i<=3;i++)ln[i]=384;
tc[2]=["2400"];
if(k){notes=3;
sp[1]="01";sp[2]="01";sp[3]="01";
}`);
    const c = parseChart(html, "HYPER");
    // 0 小節目は 3/4（96）、1 小節目も 3/4、2・3 小節目は 4/4（128）
    expect([c.measureLens[0], c.measureLens[1], c.measureLens[2], c.measureLens[3]]).toEqual([96, 96, 128, 128]);
    // 120 BPM の 1 拍 = 500ms。1 小節目の頭 = 3 拍 = 1500ms、2 小節目の頭 = 3000ms、そこから 240 BPM で 4 拍 = 1000ms
    expect(c.notes.map((n) => Math.round(n.ms))).toEqual([1500, 3000, 4000]);
  });
});
