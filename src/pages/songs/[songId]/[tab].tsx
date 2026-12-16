import type { GetServerSideProps } from "next";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { PageContainer } from "@/components/ui/complex/layout/page-header/page-header";
import { Meta, JsonLd } from "@/components/partials/common/PageChrome/Head";
import SongDetailContent from "@/components/partials/features/Songs/SongDetail";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { SITE_URL } from "@/constants/site/url";
import Box from "@/components/ui/complex/layout/box/box";

const VALID_TABS = [
  "chart",
  "similar",
  "practice",
  "ranking",
  "pattern",
] as const;
type Tab = (typeof VALID_TABS)[number];

const TAB_META: Record<
  Tab,
  { label: string; descSuffix: string; schemaType: string }
> = {
  chart: {
    label: "譜面",
    descSuffix: "の譜面と攻略メモ、皿・縦連・同時押しなど要素ごとの強い区間。",
    schemaType: "Article",
  },
  similar: {
    label: "類似楽曲",
    descSuffix: "に譜面傾向が似ている楽曲一覧。",
    schemaType: "ItemList",
  },
  practice: {
    label: "練習曲",
    descSuffix: "の主な要素を練習できる楽曲一覧。",
    schemaType: "ItemList",
  },
  ranking: {
    label: "ランキング",
    descSuffix: "のBPIM2登録ユーザー内スコアランキング",
    schemaType: "Dataset",
  },
  pattern: {
    label: "当たり譜面",
    descSuffix: "の当たり譜面一覧（独自の譜面解析に基づく）。",
    schemaType: "Article",
  },
};

interface SongMeta {
  title: string;
  difficulty: string;
  difficultyLevel: number;
  notes: number;
  bpm: string;
}

interface Props {
  tab: Tab;
  songId: number;
  songMeta: SongMeta | null;
}

const BASE_URL = SITE_URL;

export default function SongDetailPage({ tab, songId, songMeta }: Props) {
  const { label, descSuffix, schemaType } = TAB_META[tab];

  const songLabel = songMeta
    ? `\u2606${songMeta.difficultyLevel} ${songMeta.title}(SP${songMeta.difficulty.slice(0, 1)})`
    : "楽曲詳細";

  const pageTitle = `${songLabel} - ${label}`;
  const description = songMeta
    ? `${songMeta.title} (${songMeta.difficulty} \u2606${songMeta.difficultyLevel}) ${descSuffix}ノーツ数: ${songMeta.notes} / BPM: ${songMeta.bpm}`
    : `beatmania IIDX 楽曲${label}`;

  const jsonLd = songMeta
    ? {
        "@context": "https://schema.org",
        "@type": schemaType,
        name: pageTitle,
        description,
        url: `${BASE_URL}/songs/${songId}/${tab}`,
        about: {
          "@type": "MusicRecording",
          name: songMeta.title,
          genre: "Electronic",
          additionalProperty: [
            {
              "@type": "PropertyValue",
              name: "difficulty",
              value: `${songMeta.difficulty} \u2606${songMeta.difficultyLevel}`,
            },
            {
              "@type": "PropertyValue",
              name: "notes",
              value: songMeta.notes,
            },
            {
              "@type": "PropertyValue",
              name: "BPM",
              value: songMeta.bpm,
            },
          ],
          isPartOf: {
            "@type": "VideoGame",
            name: "beatmania IIDX",
          },
        },
      }
    : null;

  return (
    <DashboardLayout>
      <Meta title={pageTitle} description={description} ogType="article" />
      {jsonLd && <JsonLd data={jsonLd} />}
      <PageContainer>
        {!isNaN(songId) ? (
          <SongDetailContent songId={songId} activeTab={tab} />
        ) : (
          <Box py={16} textAlign="center" fontSize="sm" color="bpim-muted">
            楽曲が見つかりませんでした
          </Box>
        )}
      </PageContainer>
    </DashboardLayout>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async ({
  params,
}) => {
  const rawSongId = params?.songId;
  const tab = params?.tab;

  if (
    !tab ||
    Array.isArray(tab) ||
    !(VALID_TABS as readonly string[]).includes(tab)
  ) {
    return {
      redirect: {
        destination: `/songs/${rawSongId}/chart`,
        permanent: false,
      },
    };
  }

  const songId = rawSongId ? parseInt(String(rawSongId), 10) : NaN;
  if (isNaN(songId)) {
    return { notFound: true };
  }

  let songMeta: SongMeta | null = null;
  try {
    const song = await songMasterRepo.getSongById(songId);
    if (!song) return { notFound: true };
    songMeta = {
      title: song.title,
      difficulty: song.difficulty,
      difficultyLevel: song.difficultyLevel,
      notes: song.notes,
      bpm: song.bpm,
    };
  } catch (error) {
    console.error("Song meta fetch error:", error);
  }

  return { props: { tab: tab as Tab, songId, songMeta } };
};
