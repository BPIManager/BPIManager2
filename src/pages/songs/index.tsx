import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import { Meta, JsonLd } from "@/components/partials/common/PageChrome/Head";
import SongListContent from "@/components/partials/features/Songs/SongList";
import PracticeSongs from "@/components/partials/features/Songs/PracticeSongs";
import RecentNotesList from "@/components/partials/features/Songs/RecentNotesList";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useRouter } from "next/router";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SITE_URL } from "@/constants/site/url";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const BASE_URL = SITE_URL;

const SONGS_JSONLD = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "楽曲情報 | BPIM2",
  description:
    "beatmania IIDX の楽曲メタ情報・難易度属性（皿・ソフラン・CN・物量など）の一覧と検索。当たり譜面検索や攻略情報も自由に書き込みできます。",
  url: `${BASE_URL}/songs`,
  isPartOf: {
    "@type": "WebSite",
    name: "BPIM2",
    url: BASE_URL,
  },
  about: {
    "@type": "VideoGame",
    name: "beatmania IIDX",
  },
};

const VIEWS = ["songs", "practice", "notes"] as const;

export default function SongsPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const view = VIEWS.find((v) => v === router.query.view) ?? "songs";
  const handleViewChange = (next: string) =>
    router.replace({ query: { ...router.query, view: next } }, undefined, {
      shallow: true,
      scroll: false,
    });
  return (
    <DashboardLayout>
      <PageHeader
        title={t("page.songs.title")}
        description={t("page.songs.desc")}
      />
      <Meta
        title={t("page.songs.title")}
        description="beatmania IIDX の楽曲メタ情報・難易度属性（皿・ソフラン・CN・物量など）の一覧と検索。当たり譜面検索や攻略情報も自由に書き込みできます。"
      />
      <JsonLd data={SONGS_JSONLD} />
      <PageContainer>
        <Tabs value={view} onValueChange={handleViewChange}>
          <Box
            display={{ md: "grid" }}
            cols={{ md: "[2fr_1fr]" }}
            align={{ md: "start" }}
            gap={{ md: 6 }}
          >
            <Flex minW={0} direction="col" gap={4}>
              <TabsList>
                <TabsTrigger value="songs">
                  {t("page.songs.search")}
                </TabsTrigger>
                <TabsTrigger value="practice">
                  {t("page.songs.practice")}
                </TabsTrigger>
                <Box asChild display={{ md: "hidden" }}>
                  <TabsTrigger value="notes">
                    {t("page.songs.comments")}
                  </TabsTrigger>
                </Box>
              </TabsList>
              <TabsContent value="songs">
                <SongListContent />
              </TabsContent>
              <TabsContent value="practice">
                <PracticeSongs />
              </TabsContent>
              <Box asChild display={{ md: "hidden" }}>
                <TabsContent value="notes">
                  <RecentNotesList />
                </TabsContent>
              </Box>
            </Flex>
            <Box display={{ base: "hidden", md: "block" }}>
              <RecentNotesList />
            </Box>
          </Box>
        </Tabs>
      </PageContainer>
    </DashboardLayout>
  );
}
