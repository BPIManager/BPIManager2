import { RotateCcw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useErrorText } from "@/hooks/videoAnalysis/useErrorText";
import { useVideoAnalysis } from "@/hooks/videoAnalysis/useVideoAnalysis";
import ExportPanel from "./ExportPanel";
import ImportPanel from "./ImportPanel";
import JudgeSummary from "./JudgeSummary";
import ResultBrowser from "./ResultBrowser";
import SideConfirm from "./SideConfirm";
import SongHeader from "./SongHeader";
import StageProgress from "./StageProgress";
import TallySection from "./TallySection";

/** プレー動画 1 本を読み込み、どのノーツで何を出したかを見て、印付きの動画を書き出す画面 */
export default function VideoAnalysis() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const { state, start, confirmSide, choose, reset } = useVideoAnalysis();
  const { stage, file, result } = state;
  const busy = stage === "layout" || stage === "confirm" || stage === "scan" || stage === "chart" || stage === "analyze";

  return (
    <div className="flex flex-col gap-6">
      <p className="text-xs text-bpim-muted">{t("videoAnalysis.privacy")}</p>
      {stage === "idle" && <ImportPanel onFile={start} />}
      {busy && file && <StageProgress stage={stage} progress={state.progress} fileName={file.name} />}
      {stage === "confirm" && <SideConfirm side={state.side} preview={state.preview} onConfirm={confirmSide} />}
      {stage === "error" && state.error && (
        <Alert variant="destructive">
          <AlertDescription>{errorText(state.error)}</AlertDescription>
        </Alert>
      )}
      {stage === "error" && state.candidates.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-bpim-muted">{t("videoAnalysis.candidates")}</p>
          <div className="flex flex-wrap gap-2">
            {state.candidates.map((c) => (
              <Button key={c.ref.song.tag} variant="outline" size="sm" onClick={() => void choose(c.ref)}>
                {c.ref.song.title}
              </Button>
            ))}
          </div>
        </div>
      )}
      {stage === "ready" && result && file && state.scan && (
        <>
          <SongHeader result={result} layout={state.scan.layout} candidates={state.candidates} onChoose={(r) => void choose(r)} />
          <JudgeSummary analysis={result.analysis} />
          <ExportPanel key={`${result.ref.song.tag}-${result.ref.difficulty}`} file={file} scan={state.scan} result={result} />
          <TallySection result={result} />
          <ResultBrowser result={result} />
        </>
      )}
      {(stage === "ready" || stage === "error") && (
        <Button variant="ghost" size="sm" className="self-start" onClick={reset}>
          <RotateCcw aria-hidden />
          {t("videoAnalysis.reset")}
        </Button>
      )}
    </div>
  );
}
