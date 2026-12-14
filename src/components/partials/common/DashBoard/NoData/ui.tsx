import { BookOpenText, Import, Settings } from "lucide-react";
import EmptyState from "@/components/ui/complex/status/empty-state";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function NoDataAlert() {
  const { t } = useTranslation();
  return <EmptyState
    title={t("dashboard.noData.title")}
    description={[t("dashboard.noData.desc"), t("dashboard.noData.desc2")]}
    animationSrc="/lottie/ghost.json"
    actions={[
      { href: "/import", icon: Import, label: t("dashboard.noData.import"), caption: t("dashboard.noData.importDesc") },
      { href: "/settings", icon: Settings, label: t("dashboard.noData.migrate"), caption: t("dashboard.noData.migrateDesc") },
      { href: "https://www.notion.so/BPIM2-32a9989ca87a80829561f4b9618f1d6f", openInNewTab: true, icon: BookOpenText, label: t("dashboard.noData.docs"), caption: t("dashboard.noData.docsDesc") },
    ]}
  />;
}
