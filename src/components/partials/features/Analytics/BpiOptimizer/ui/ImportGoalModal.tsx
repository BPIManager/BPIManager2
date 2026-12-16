import { useState } from "react";
import { User as FirebaseUser } from "firebase/auth";
import { CircleDashed } from "lucide-react";
import { toast } from "sonner";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  fetchImportOptimizeMemo,
  type ImportedGoalTarget,
} from "@/services/swr/analytics";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";

/** 他ユーザーが共有したreportIdを入力させ、曲目をカスタム目標作成画面に取り込む。 */
const ImportGoalModal = ({
  isOpen,
  onClose,
  userId,
  fbUser,
  initialReportId,
  onImported,
}: {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  fbUser?: FirebaseUser | null;
  /** ディープリンクで渡されたreportId（入力欄の初期値） */
  initialReportId?: string;
  onImported: (targets: ImportedGoalTarget[]) => void;
}) => {
  const { t } = useTranslation();
  const [reportId, setReportId] = useState(initialReportId ?? "");
  const [prevInitial, setPrevInitial] = useState(initialReportId);
  if (initialReportId !== prevInitial) {
    setPrevInitial(initialReportId);
    setReportId(initialReportId ?? "");
  }
  const [isLoading, setIsLoading] = useState(false);

  const handleImport = async () => {
    const trimmed = reportId.trim();
    if (!trimmed || !userId) return;
    setIsLoading(true);
    try {
      const targets = await fetchImportOptimizeMemo(userId, fbUser, trimmed);
      if (targets.length === 0) {
        toast.error(t("optimizer.import.empty"));
        return;
      }
      onImported(targets);
      setReportId("");
    } catch {
      toast.error(t("optimizer.import.notFound"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          setReportId("");
          onClose();
        }
      }}
      title={t("optimizer.import.title")}
      description={t("optimizer.import.desc")}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t("optimizer.customGoal.cancel")}
          </Button>
          <Button
            onClick={handleImport}
            disabled={!reportId.trim() || isLoading}
          >
            {isLoading && <InlineSpinner icon={CircleDashed} />}
            {t("optimizer.import.submit")}
          </Button>
        </>
      }
    >
      <Box asChild h={9} numeric>
        <Input
          autoFocus
          value={reportId}
          onChange={(e) => setReportId(e.target.value)}
          placeholder={t("optimizer.import.placeholder")}
        />
      </Box>
    </ResponsiveSheet>
  );
};

export default ImportGoalModal;
