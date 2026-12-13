import { useEffect } from "react";
import { useRouter } from "next/router";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import { PageLoader } from "@/components/ui/loading-spinner";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useUser } from "@/contexts/users/UserContext";

/** ログイン中のユーザー本人の譜面傾向別実力分析ページへ移動する。未ログインならログイン画面を出す */
function TendencyShare() {
  const router = useRouter();
  const { user, isLoading } = useUser();
  const userId = user?.userId;

  useEffect(() => {
    if (!userId || !router.isReady) return;
    router.replace(`/users/${userId}/tendency/${latestVersion}`);
  }, [userId, router]);

  if (isLoading || user) return <PageLoader />;

  return <LoginRequiredCard />;
}

export default TendencyShare;
