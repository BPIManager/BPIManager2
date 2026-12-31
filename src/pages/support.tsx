import { useEffect } from "react";
import { useRouter } from "next/router";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import SupportersPage from "@/components/partials/features/Supporters";
import { useIsNativeApp } from "@/hooks/common/useIsNativeApp";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function SupportersPageRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const isNativeApp = useIsNativeApp();

  // ストアの規約に合わせ、アプリの中では支援のページを見せない
  useEffect(() => {
    if (isNativeApp) void router.replace("/");
  }, [isNativeApp, router]);
  if (isNativeApp) return null;

  return (
    <DashboardLayout>
      <Meta
        title={t("page.support.title")}
        description={t("page.support.desc")}
      />
      <SupportersPage />
    </DashboardLayout>
  );
}
