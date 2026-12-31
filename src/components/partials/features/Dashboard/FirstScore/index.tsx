import { mutate } from "swr";
import ImportResults from "@/components/partials/common/Import/ImportResults";
import { WidgetColumns } from "@/components/ui/complex/layout/widget-grid/widget-grid";
import { useImportForm } from "@/hooks/import/useImportForm";
import OtherMethods from "./OtherMethods";
import RegisterCard from "./RegisterCard";

interface FirstScoreProps {
  /** スコアが 1 件も無いか。登録した後も結果を出すので、この部品は置いたままにする */
  isShown: boolean;
  /** 貼り付けて登録する面を開く */
  onPaste: () => void;
}

/** スコアが 1 件も無い人に、最初の登録をその場で済ませてもらう */
const FirstScore = ({ isShown, onPaste }: FirstScoreProps) => {
  const { score, results } = useImportForm(() => void mutate(() => true));

  return (
    <>
      {isShown && (
        <WidgetColumns aside={<OtherMethods />}>
          <RegisterCard score={score} onPaste={onPaste} />
        </WidgetColumns>
      )}
      <ImportResults {...results} />
    </>
  );
};

export default FirstScore;
