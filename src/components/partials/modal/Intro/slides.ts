import type { Tour } from "@/components/ui/complex/media/screen-tour/timeline";
import type { TranslationKey } from "@/lib/i18n/translations";

/** 文を翻訳のキーで持つ Tour */
export interface TourSource extends Omit<Tour, "notes"> {
  notes?: [
    from: number,
    to: number | undefined,
    x: number,
    y: number,
    text: TranslationKey,
  ][];
}

export interface IntroSlide {
  id: string;
  label: TranslationKey;
  title: TranslationKey;
  text?: TranslationKey;
  /** 省くと、インポート画面以外の登録方法の手順を並べる */
  tour?: TourSource;
}

const DASHBOARD = { src: "/intro/dash.webp", height: 4628 };

/** 紹介のページ。画像は見本データの画面を幅 390px で写したもの */
export const INTRO_SLIDES: IntroSlide[] = [
  {
    id: "import",
    label: "intro.import.label",
    title: "intro.import.title",
    text: "intro.import.text",
    tour: {
      seconds: 5.2,
      shots: [
        { src: "/intro/import_a.webp", height: 780 },
        {
          src: "/intro/import_c.webp",
          height: 780,
          at: 3.1,
          scroll: [[3.1, 100]],
        },
      ],
      taps: [
        [1.2, 305, 173],
        [2.8, 195, 403],
      ],
      mark: { at: 4, x: 60, y: 322, w: 270, h: 104 },
    },
  },
  {
    id: "guides",
    label: "intro.import.label",
    title: "intro.guides.title",
  },
  {
    id: "dashboard",
    label: "intro.dashboard.label",
    title: "intro.dashboard.title",
    text: "intro.dashboard.text",
    tour: {
      seconds: 12,
      shots: [
        {
          ...DASHBOARD,
          scroll: [
            [1.6, 380],
            [3.4, 740],
            [5.2, 1940],
            [7, 2710],
            [8.8, 3230],
            [10.6, 3750],
          ],
        },
      ],
    },
  },
  {
    id: "songs",
    label: "intro.songs.label",
    title: "intro.songs.title",
    text: "intro.songs.text",
    tour: {
      seconds: 13,
      shots: [
        { src: "/intro/songs_a.webp", height: 1436 },
        {
          src: "/intro/filter_a.webp",
          height: 1564,
          at: 1.7,
          scroll: [[2.2, 480]],
        },
        {
          src: "/intro/filter_b.webp",
          height: 1564,
          at: 3.9,
          scroll: [
            [3.9, 480],
            [4.9, 920],
            [10, 1084],
          ],
        },
        { src: "/intro/songs_f.webp", height: 840, at: 11.2 },
      ],
      taps: [
        [1.4, 360, 74],
        [3.6, 319, 585],
        [10.9, 195, 1498],
      ],
      notes: [
        [2.7, 4.7, 100, 550, "intro.songs.noteUpdated"],
        [5.4, 7.6, 146, 1006, "intro.songs.noteTendency"],
        [7.8, 10, 90, 1166, "intro.songs.noteOption"],
      ],
    },
  },
  {
    id: "tendency",
    label: "intro.tendency.label",
    title: "intro.tendency.title",
    text: "intro.tendency.text",
    tour: {
      seconds: 6,
      shots: [
        {
          src: "/intro/tendency.webp",
          height: 1836,
          scroll: [
            [1.8, 420],
            [3.2, 1370],
          ],
        },
      ],
      mark: { at: 4.8, x: 12, y: 1600, w: 366, h: 186 },
    },
  },
  {
    id: "goal",
    label: "intro.goal.label",
    title: "intro.goal.title",
    text: "intro.goal.text",
    tour: {
      seconds: 19.5,
      shots: [
        { src: "/intro/goal_a.webp", height: 1190, scroll: [[1.4, 440]] },
        {
          src: "/intro/goal_b.webp",
          height: 1364,
          at: 3.7,
          scroll: [[6.5, 900]],
        },
        { src: "/intro/goal_c.webp", height: 900, at: 12.2 },
        { ...DASHBOARD, at: 15.9, scroll: [[15.9, 3752]] },
      ],
      taps: [
        [3.4, 195, 779],
        [11.9, 195, 1328],
      ],
      notes: [
        [4.1, 6.4, 36, 250, "intro.goal.noteTendency"],
        [7, 9, 195, 1114, "intro.goal.noteTarget"],
        [9.3, 11.2, 195, 1297, "intro.goal.noteScope"],
        [12.6, 15.6, 300, 160, "intro.goal.noteAuto"],
        [16.5, undefined, 100, 3888, "intro.goal.noteDashboard"],
      ],
    },
  },
  {
    id: "rival",
    label: "intro.rival.label",
    title: "intro.rival.title",
    text: "intro.rival.text",
    tour: {
      seconds: 15.5,
      shots: [
        { src: "/intro/find_a.webp", height: 1036 },
        { src: "/intro/find_b.webp", height: 820, at: 4.3 },
        {
          src: "/intro/find_c.webp",
          height: 820,
          at: 5.8,
          scroll: [[6.5, 477]],
        },
        {
          src: "/intro/compare.webp",
          height: 1786,
          at: 10.3,
          scroll: [
            [10.3, 740],
            [11.8, 960],
            [13.5, 1350],
          ],
        },
      ],
      taps: [
        [4, 150, 262],
        [5.5, 195, 99],
      ],
      notes: [
        [0.6, 3.5, 90, 300, "intro.rival.noteFind"],
        [7.1, 10, 195, 742, "intro.rival.noteCompare"],
      ],
    },
  },
  {
    id: "arena",
    label: "intro.arena.label",
    title: "intro.arena.title",
    text: "intro.arena.text",
    tour: {
      seconds: 14.4,
      shots: [
        { src: "/intro/arena_a.webp", height: 1236, scroll: [[0.9, 1000]] },
        { src: "/intro/song_a.webp", height: 960, at: 5.2 },
        { src: "/intro/vs.webp", height: 1176, at: 9.5, scroll: [[10.7, 440]] },
      ],
      notes: [
        [1.7, 4.8, 245, 1098, "intro.arena.noteList"],
        [5.9, 9, 90, 404, "intro.arena.noteLine"],
        [11.4, undefined, 285, 674, "intro.arena.noteCompare"],
      ],
    },
  },
];
