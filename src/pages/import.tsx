import { useRouter } from "next/router";
import { mutate } from "swr";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import ImportResults from "@/components/partials/common/Import/ImportResults";
import ImportView from "@/components/partials/features/Import/View";
import { PageLoader } from "@/components/ui/loaders";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useImportForm } from "@/hooks/import/useImportForm";

export default function ImportPage() {
  const router = useRouter();
  const { user, isLoading } = useUser();
  const { t } = useTranslation();
  const { score, tower, results } = useImportForm(
    // ダッシュボードへ戻ったときに、取り込む前の値が残らないようにする
    () => void mutate(() => true),
  );

  if (isLoading) return <PageLoader />;

  return (
    <>
      <Meta title={t("page.import.title")} noIndex />

      <ImportView
        defaultTab={router.query.tab === "tower" ? "tower" : "score"}
        isLoggedIn={!!user?.userId}
        score={score}
        tower={tower}
      />

      <ImportResults {...results} />
    </>
  );
}
