import {
  ChartArea,
  ChartNoAxesGantt,
  Clapperboard,
  Crown,
  ListIcon,
  ListMusic,
  Music,
  ScanSearch,
  ScrollText,
  Search,
  Swords,
  Table,
  Target,
  Ticket,
  Trophy,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { arenaDataVersion } from "@/constants/iidx/iidxVersions";
import { TOP_RANKER_VERSIONS } from "@/constants/iidx/topRankerAreas";
import type { TranslationKey } from "@/lib/i18n/translations";
import type { TotalBpiScope } from "@/utils/stats/totalBpiScope";

export interface ShortcutContext {
  userId: string;
  version: string;
  scope: TotalBpiScope;
}

export interface DashboardShortcut {
  id: string;
  label: TranslationKey;
  icon: LucideIcon;
  /** 行き先。絞り込みを受け取れるページには、ダッシュボードの条件を渡す */
  href: (c: ShortcutContext) => string;
}

export interface ShortcutGroup {
  label: TranslationKey;
  items: DashboardShortcut[];
}

/** ダッシュボードの一番上に置けるショートカット */
export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    label: "dashboard.shortcut.group.score",
    items: [
      {
        id: "songList",
        label: "dashboard.shortcut.songList",
        icon: ListMusic,
        href: ({ version, scope }) =>
          `/my/${version}?${new URLSearchParams({
            levels: scope.levels.join(","),
            difficulties: scope.difficulties.join(","),
          })}`,
      },
      {
        id: "scoreLog",
        label: "dashboard.shortcut.scoreLog",
        icon: ScrollText,
        href: ({ userId, version }) => `/users/${userId}/logs/${version}`,
      },
      {
        id: "goals",
        label: "dashboard.shortcut.goals",
        icon: Target,
        href: () => "/optimizer",
      },
      {
        id: "tendency",
        label: "dashboard.shortcut.tendency",
        icon: ScanSearch,
        href: ({ userId, version }) => `/users/${userId}/tendency/${version}`,
      },
      {
        id: "allSongs",
        label: "dashboard.shortcut.allSongs",
        icon: ListIcon,
        href: ({ version }) => `/my/all/${version}`,
      },
    ],
  },
  {
    label: "dashboard.shortcut.group.rival",
    items: [
      {
        id: "rivals",
        label: "dashboard.shortcut.rivals",
        icon: UsersIcon,
        href: () => "/rivals",
      },
      {
        id: "timeline",
        label: "dashboard.shortcut.timeline",
        icon: ChartNoAxesGantt,
        href: () => "/timeline",
      },
      {
        id: "findRivals",
        label: "dashboard.shortcut.findRivals",
        icon: Search,
        href: () => "/rivals/search",
      },
      {
        id: "ranking",
        label: "dashboard.shortcut.ranking",
        icon: Trophy,
        href: () => "/ranking/global",
      },
    ],
  },
  {
    label: "dashboard.shortcut.group.analytics",
    items: [
      {
        id: "compare",
        label: "dashboard.shortcut.compare",
        icon: ChartArea,
        href: () => "/analytics",
      },
      {
        id: "aaa",
        label: "dashboard.shortcut.aaa",
        icon: Table,
        href: () => "/metrics/AAADifficultyTable",
      },
      {
        id: "arena",
        label: "dashboard.shortcut.arena",
        icon: Swords,
        href: () =>
          `/metrics/arenaAverage/${arenaDataVersion}?difficultyLevel=12`,
      },
      {
        id: "topRankers",
        label: "dashboard.shortcut.topRankers",
        icon: Crown,
        href: ({ userId }) =>
          `/users/${userId}/top-rankers/${TOP_RANKER_VERSIONS[TOP_RANKER_VERSIONS.length - 1]}`,
      },
    ],
  },
  {
    label: "dashboard.shortcut.group.other",
    items: [
      {
        id: "songs",
        label: "dashboard.shortcut.songs",
        icon: Music,
        href: () => "/songs",
      },
      {
        id: "tickets",
        label: "dashboard.shortcut.tickets",
        icon: Ticket,
        href: () => "/tickets",
      },
      {
        id: "video",
        label: "dashboard.shortcut.video",
        icon: Clapperboard,
        href: () => "/video-analysis",
      },
    ],
  },
];

export const ALL_SHORTCUTS = SHORTCUT_GROUPS.flatMap((g) => g.items);
export const DEFAULT_SHORTCUT_IDS = ["songList", "scoreLog", "rivals"];
