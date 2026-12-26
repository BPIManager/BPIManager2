import { SWRConfig } from "swr";
import { useUser } from "@/contexts/users/UserContext";
import { FilterProvider } from "@/contexts/stats/FilterContext";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import Dashboard from "@/components/partials/features/Dashboard";
import LoginPage from "@/components/partials/features/LogIn/ui";
import { PageLoader } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { SITE_URL } from "@/constants/site/url";

/** 一度見た条件へ戻ったとき、しばらくは取り直さない。取り込んだ後は ImportSheet がすべて取り直す */
const SWR_OPTIONS = { dedupingInterval: 60_000 };

export default function DashboardPage() {
  const { isLoading: isUserLoading, fbUser } = useUser();
  const { t } = useTranslation();

  if (isUserLoading) {
    // 未認証判定が終わる前の初回レンダー（＝クローラが見る静的HTML）でも
    // マーケティング用のMeta（LoginPageと同内容）が出るようにする
    return (
      <>
        <Meta
          title=""
          description={t("login.subTitle")}
          ogImage={`${SITE_URL}${API_V2_PREFIX}/site/ogp-sample`}
        />
        <PageLoader />
      </>
    );
  }

  if (!fbUser) return <LoginPage />;

  return (
    <SWRConfig value={SWR_OPTIONS}>
      <FilterProvider>
        <Meta noIndex title={t("page.dashboard.title")} />
        <Dashboard userId={fbUser.uid} />
      </FilterProvider>
    </SWRConfig>
  );
}
