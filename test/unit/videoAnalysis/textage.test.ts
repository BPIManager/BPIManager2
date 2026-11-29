import { describe, expect, it } from "vitest";
import { decodeMeasure, parseChart } from "@/lib/videoAnalysis/chart/parse";
import { runPage } from "@/lib/videoAnalysis/chart/script";
import { parseTitleTable } from "@/lib/videoAnalysis/chart/titles";
import { chartUrl } from "@/lib/videoAnalysis/chart/links";

/** textage の譜面ページと同じ形の、小さな作り物 */
const PAGE = `<html><head></head><body><script type="text/javascript"><!--
genre="G";title="SAMPLE";
artist="A";bpm="120";measure=2;gap--;
if(k){notes=3;
sp[1]="0102";
sp[2]=sp[1];
if(a){notes=4;
sp[1]="x0080301@0101";
sp[2]="80";
}
}else{notes=9;
sp[1]="ff";
}
//--></script></body></html>`;

describe("decodeMeasure", () => {
  it("16 進 2 文字を 1 区切りとして、ビットをレーンにする", () => {
    // 2 区切り: 前半 = 皿、後半 = 鍵盤 1
    expect(decodeMeasure("0102", 128)).toEqual([
      [0, 0],
      [64, 1],
    ]);
  });
  it("x 形式は @NN で区切りを飛ばす", () => {
    // 長さ 8（4 区切り）: 03 = 皿+鍵盤1、01 = 皿、@01 で 1 つ飛ばし、01 = 皿
    expect(decodeMeasure("x0080301@0101", 128)).toEqual([
      [0, 0],
      [0, 1],
      [32, 0],
      [96, 0],
    ]);
  });
});

describe("runPage", () => {
  it("if/else の分岐を追い、参照（sp[2]=sp[1]）も解く", () => {
    const hyper = runPage(PAGE, new Set(["k", "hps"]));
    expect(hyper.vars.get("notes")).toBe(3);
    expect(hyper.sp.get(2)).toBe("0102");
    expect(hyper.gap).toBe(0);
    const another = runPage(PAGE, new Set(["k", "a"]));
    expect(another.vars.get("notes")).toBe(4);
    expect(another.sp.get(2)).toBe("80");
  });
});

describe("parseChart", () => {
  it("ノーツを並び順に、時刻つきで返す", () => {
    const c = parseChart(PAGE, "ANOTHER");
    expect(c.title).toBe("SAMPLE");
    expect(c.notes.map((n) => [n.measure, n.pos, n.lane])).toEqual([
      [1, 0, 0],
      [1, 0, 1],
      [1, 32, 0],
      [1, 96, 0],
      [2, 0, 7],
    ]);
    // 120 BPM の 1 拍 = 500ms。gap-- のページは 0 小節目から数えるので、2 小節目の頭 = 4000ms
    expect(c.notes[4]!.ms).toBeCloseTo(4000);
  });
});

describe("parseTitleTable", () => {
  it("コメントや副題があっても読む", () => {
    const js = `titletbl={
'deadrabt'\t:[34,3405,0,"DJENTLE ZAAGBREAKSTEP","Hylen feat. DJ 14 (SCRATCHING)","DEADRABBIT!!"],
'acidvis':[33,3905,1,"DRUM & BASS"/*"LIQUID FUNK"*/,"L.E.D.","ACID VISION"],
'backfwfv':[0,3909,1,"TRANCE","Sota Fujimori","Back Into The Light","<br>-Feeling Won't Fade Vocal Mix-"],
};`;
    const songs = parseTitleTable(js);
    expect(songs.map((s) => [s.tag, s.version, s.title])).toEqual([
      ["deadrabt", 34, "DEADRABBIT!!"],
      ["acidvis", 33, "ACID VISION"],
      ["backfwfv", 0, "Back Into The Light"],
    ]);
    expect(songs[2]!.subtitle).toBe("-Feeling Won't Fade Vocal Mix-");
  });
});

describe("chartUrl", () => {
  const song = { tag: "deadrabt", version: 34, genre: "", artist: "", title: "", subtitle: "" };
  it("配置が分かれば R 付きで開く", () => {
    expect(chartUrl({ song, difficulty: "ANOTHER", level: 12 }, [5, 3, 6, 4, 7, 1, 2])).toBe("https://textage.cc/score/34/deadrabt.html?1AC00R0536471201234567");
    expect(chartUrl({ song, difficulty: "HYPER", level: 10 }, [1, 2, 3, 4, 5, 6, 7])).toBe("https://textage.cc/score/34/deadrabt.html?1HA00");
  });
});
