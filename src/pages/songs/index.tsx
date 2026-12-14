import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { Music as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import { Meta, JsonLd } from "@/components/partials/common/PageChrome/Head";
import SongListContent from "@/components/partials/features/Songs/SongList";
import PracticeSongs from "@/components/partials/features/Songs/PracticeSongs";
import RecentNotesList from "@/components/partials/features/Songs/RecentNotesList";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useRouter } from "next/router";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SITE_URL } from "@/constants/site/url";
import { Stack } from "@/components/ui/complex/layout/layout";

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
      <PageHeading
        icon={PageHeadingIcon}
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
          <div className="md:grid md:grid-cols-[2fr_1fr] md:items-start md:gap-6">
            <Stack gap="xl" minWidth="0">
              <TabsList>
                <TabsTrigger value="songs">
                  {t("page.songs.search")}
                </TabsTrigger>
                <TabsTrigger value="practice">
                  {t("page.songs.practice")}
                </TabsTrigger>
                <TabsTrigger value="notes" className="md:hidden">
                  {t("page.songs.comments")}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="songs">
                <SongListContent />
              </TabsContent>
              <TabsContent value="practice">
                <PracticeSongs />
              </TabsContent>
              <TabsContent value="notes" className="md:hidden">
                <RecentNotesList />
              </TabsContent>
            </Stack>
            <div className="hidden md:block">
              <RecentNotesList />
            </div>
          </div>
        </Tabs>
      </PageContainer>
    </DashboardLayout>
  );
}
