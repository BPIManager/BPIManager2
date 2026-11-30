import { useMemo } from "react";
import { FlaskConical, RotateCcw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useErrorText } from "@/hooks/videoAnalysis/useErrorText";
import { useVideoAnalysis } from "@/hooks/videoAnalysis/useVideoAnalysis";
import { judgedNotes } from "@/lib/videoAnalysis/playback/build";
import ChartPicker from "./ChartPicker";
import ExportPanel from "./ExportPanel";
import ImportPanel from "./ImportPanel";
import JudgeSummary from "./JudgeSummary";
import ResultBrowser from "./ResultBrowser";
import SideConfirm from "./SideConfirm";
import SongHeader from "./SongHeader";
import StageProgress from "./StageProgress";
import TallySection from "./TallySection";

/** α版のあいだ、使う前に知っておいてほしい制約 */
const ALPHA_LIMITS = [
  "videoAnalysis.alpha.load",
  "videoAnalysis.alpha.sRandom",
  "videoAnalysis.alpha.lift",
  "videoAnalysis.alpha.bpm",
  "videoAnalysis.alpha.sudden",
  "videoAnalysis.alpha.ui",
] as const;

/** プレー動画 1 本を読み込み、どのノーツで何を出したかを見て、印付きの動画を書き出す画面 */
export default function VideoAnalysis() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const { state, start, confirmSide, choose, reset } = useVideoAnalysis();
  const { stage, file, result } = state;
  const judged = useMemo(() => (state.scan ? judgedNotes(state.scan) : null), [state.scan]);
  const busy = stage === "layout" || stage === "confirm" || stage === "scan" || stage === "chart" || stage === "analyze";

  return (
    <div className="flex flex-col gap-6">
      <Alert variant="info">
        <FlaskConical aria-hidden />
        <AlertTitle>{t("videoAnalysis.alpha.title")}</AlertTitle>
        <AlertDescription>
          <ul className="list-disc pl-4">
            {ALPHA_LIMITS.map((key) => (
              <li key={key}>{t(key)}</li>
            ))}
          </ul>
          <p>{t("videoAnalysis.alpha.announce")}</p>
        </AlertDescription>
      </Alert>
      <p className="text-xs text-bpim-muted">{t("videoAnalysis.privacy")}</p>
      {stage === "idle" && <ImportPanel onFile={start} />}
      {busy && file && <StageProgress stage={stage} progress={state.progress} fileName={file.name} />}
      {stage === "confirm" && <SideConfirm side={state.side} preview={state.preview} onConfirm={confirmSide} />}
      {stage === "error" && state.error && (
        <Alert variant="destructive">
          <AlertDescription>{errorText(state.error)}</AlertDescription>
        </Alert>
      )}
      {/* 譜面が見つからなかったとき（動画は読めている）は、曲と難易度を選んでもらう */}
      {stage === "error" && state.scan && <ChartPicker candidates={state.candidates} current={null} judged={judged} onChoose={(r) => void choose(r)} />}
      {stage === "ready" && result && file && state.scan && (
        <>
          <SongHeader result={result} layout={state.scan.layout} candidates={state.candidates} judged={judged} onChoose={(r) => void choose(r)} />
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
