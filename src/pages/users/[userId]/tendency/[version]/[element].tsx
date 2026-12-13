import { useRouter } from "next/router";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import TendencyDetail from "@/components/partials/features/ElementTendency/Detail";
import TendencyShell from "@/components/partials/features/ElementTendency/Shell";
import { isSongElement } from "@/constants/iidx/songElements";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function TendencyElementPage() {
  const router = useRouter();
  const { isLoading } = useUser();
  const { t } = useTranslation();
  if (!router.isReady || isLoading) return null;
  const { userId, version, element } = router.query as Record<string, string>;

  return (
    <TendencyShell userId={userId} title={t("page.tendency.title")}>
      {isSongElement(element) ? <TendencyDetail key={element} userId={userId} version={version} element={element} /> : <FetchErrorState error={{ status: 404 }} className="min-h-64" />}
    </TendencyShell>
  );
}
