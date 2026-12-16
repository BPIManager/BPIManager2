import { useRouter } from "next/router";
import TendencyOverview from "@/components/partials/features/ElementTendency/Overview";
import TendencyShell from "@/components/partials/features/ElementTendency/Shell";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function TendencyPage() {
  const router = useRouter();
  const { isLoading } = useUser();
  const { t } = useTranslation();
  if (!router.isReady || isLoading) return null;
  const { userId, version } = router.query as Record<string, string>;

  return (
    <TendencyShell
      userId={userId}
      title={t("page.tendency.title")}
      description={t("page.tendency.desc")}
    >
      <TendencyOverview userId={userId} version={version} />
    </TendencyShell>
  );
}
