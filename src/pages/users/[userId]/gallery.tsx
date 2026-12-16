import { useRouter } from "next/router";
import UserProfileLayout from "@/components/partials/common/Profile/Layout/layout";
import ProfileMeta from "@/components/partials/common/Profile/Meta";
import GallerySection from "@/components/partials/features/Gallery";
import { TabsContent } from "@/components/ui/tabs";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function UserGalleryPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const userId = router.query.userId as string;
  if (!userId) return null;

  return (
    <UserProfileLayout userId={userId} currentTab="gallery">
      <ProfileMeta
        title={t("gallery.title")}
        description={t("gallery.title")}
      />
      <TabsContent value="gallery">
        <GallerySection userId={userId} />
      </TabsContent>
    </UserProfileLayout>
  );
}
