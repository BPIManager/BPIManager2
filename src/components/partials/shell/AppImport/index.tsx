import { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { toast } from "sonner";
import { mutate } from "swr";
import ImportResults from "@/components/partials/common/Import/ImportResults";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useImportForm } from "@/hooks/import/useImportForm";
import {
  APP_IMPORT_EVENT,
  notifyAppScoresUpdated,
  type AppImportEvent,
} from "@/utils/common/nativeApp";

const TOAST_ID = "app-import";

/** BPIM2-Flutter が裏側で取ったスコアを取り込む。どのページにいても、状況をトーストで出す */
const AppImport = () => {
  const { fbUser } = useUser();
  const { t, tFormat } = useTranslation();
  const router = useRouter();
  const { importCsv, results } = useImportForm(() => void mutate(() => true));

  const showLoading = (title: string, description?: string) =>
    toast.loading(title, { id: TOAST_ID, description, duration: Infinity });

  const handle = async (event: AppImportEvent) => {
    switch (event.type) {
      case "connecting":
        showLoading(t("import.app.connecting"));
        break;
      case "progress":
        showLoading(
          t("import.app.fetching"),
          tFormat("import.app.progress", {
            level: event.level,
            page: event.page,
            songs: event.songs,
          }),
        );
        break;
      case "done":
        showLoading(t("import.app.importing"));
        await importCsv(event.csv);
        toast.dismiss(TOAST_ID);
        break;
      case "cancel":
        toast.dismiss(TOAST_ID);
        break;
      case "error":
        toast.error(t("import.app.failed"), {
          id: TOAST_ID,
          description: t(`import.app.error.${event.reason}`),
          duration: 8000,
        });
    }
  };

  const latest = useRef({ handle, close: results.onCloseScore });
  useEffect(() => {
    latest.current = { handle, close: results.onCloseScore };
  });

  useEffect(() => {
    // ログイン中と分かるまでは受け取らない。アプリは /import のページから入れ直す
    if (!fbUser) return;
    const onEvent = (e: Event) => {
      e.preventDefault();
      void latest.current.handle((e as CustomEvent<AppImportEvent>).detail);
    };
    window.addEventListener(APP_IMPORT_EVENT, onEvent);
    return () => window.removeEventListener(APP_IMPORT_EVENT, onEvent);
  }, [fbUser]);

  // ページをまたいで残るので、結果からほかのページへ移ったら閉じる
  useEffect(() => {
    const close = () => latest.current.close();
    router.events.on("routeChangeComplete", close);
    return () => router.events.off("routeChangeComplete", close);
  }, [router.events]);

  return (
    <ImportResults
      {...results}
      onCloseScore={() => {
        results.onCloseScore();
        notifyAppScoresUpdated();
      }}
    />
  );
};

export default AppImport;
