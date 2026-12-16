import { useRouter } from "next/router";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import TendencyDetail from "@/components/partials/features/ElementTendency/Detail";
import TendencyShell from "@/components/partials/features/ElementTendency/Shell";
import { isSongElement } from "@/constants/iidx/songElements";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";

export default function TendencyElementPage() {
  const router = useRouter();
  const { isLoading } = useUser();
  const { t } = useTranslation();
  if (!router.isReady || isLoading) return null;
  const { userId, version, element } = router.query as Record<string, string>;

  return (
    <TendencyShell userId={userId} title={t("page.tendency.title")}>
      {isSongElement(element) ? (
        <TendencyDetail
          key={element}
          userId={userId}
          version={version}
          element={element}
        />
      ) : (
        <Box asChild minH={64}>
          <FetchErrorState error={{ status: 404 }} />
        </Box>
      )}
    </TendencyShell>
  );
}
