import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  fingerAt,
  layoutShots,
  noteRoom,
} from "@/components/ui/complex/media/screen-tour/timeline";
import { INTRO_SLIDES } from "@/components/partials/modal/Intro/slides";
import { translations } from "@/lib/i18n/translations";

const tours = INTRO_SLIDES.flatMap((s) =>
  s.tour ? [{ id: s.id, ...s.tour }] : [],
);

describe("紹介の動画", () => {
  it.each(tours)("$id の画像がすべてある", (tour) => {
    tour.shots.forEach((s) => expect(existsSync(`public${s.src}`)).toBe(true));
  });

  // 375×553・390×844・PC で見えている高さ（幅 390px 換算）
  it.each([145, 380, 420])(
    "高さ %i でも、フキダシが出ている間は画面の中に収まる",
    (view) => {
      tours.forEach((tour) => {
        const source = {
          ...tour,
          notes: tour.notes?.map(([from, to, x, y, key]) => ({
            from,
            to,
            x,
            y,
            text: translations[key].ja,
          })),
        };
        source.notes?.forEach((note) => {
          const time = Math.min(note.from + 1.5, note.to ?? tour.seconds);
          const shot = layoutShots(source, time, view).findLast(
            (s) => time >= s.start,
          )!;
          const above = note.y > shot.height - noteRoom(note.text);
          const top = note.y + shot.top;
          expect(top).toBeGreaterThan(above ? noteRoom(note.text) - 14 : 0);
          expect(
            top + (above ? 0 : noteRoom(note.text) - 12),
          ).toBeLessThanOrEqual(view);
        });
      });
    },
  );

  it("フキダシは読める長さ（2 秒近く）出し、どの言語でも画面の幅に収まる長さにする", () => {
    const width = (s: string) =>
      [...s].reduce((n, c) => n + (c.charCodeAt(0) > 0xff ? 15 : 8.5), 24);
    tours.forEach((tour) =>
      tour.notes?.forEach(([from, to, , , key]) => {
        expect((to ?? tour.seconds) - from).toBeGreaterThanOrEqual(1.8);
        Object.values(translations[key]).forEach((text) =>
          text
            .split("\n")
            .forEach((line) =>
              expect(width(line), line).toBeLessThanOrEqual(390),
            ),
        );
      }),
    );
  });
});

describe("fingerAt", () => {
  it("押す瞬間にその位置で沈み込み、最後に押したあとは消える", () => {
    const taps: [number, number, number][] = [[1, 100, 200]];
    const finger = fingerAt(taps, 1);
    expect(finger?.press).toBe(1);
    expect(finger?.x).toBeCloseTo(100, -1);
    expect(fingerAt(taps, 2)).toBeNull();
  });
});
