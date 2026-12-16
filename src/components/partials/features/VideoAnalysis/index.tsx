import { useMemo } from "react";
import { RotateCcw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useErrorText } from "@/hooks/videoAnalysis/useErrorText";
import { useVideoAnalysis } from "@/hooks/videoAnalysis/useVideoAnalysis";
import { judgedNotes } from "@/lib/videoAnalysis/playback/build";
import ChartPicker from "./ChartPicker";
import FailureDialog from "./FailureDialog";
import AlphaNotice from "./AlphaNotice";
import Intro from "./Intro";
import ModelDialog from "./ModelDialog";
import ResultView from "./ResultView";
import SideConfirm from "./SideConfirm";
import StageProgress from "./StageProgress";
import PrivacyNote, { StatsConsentDialog } from "./StatsConsent";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

/** プレー動画 1 本を読み込み、どのノーツで何を出したかを見て、印付きの動画を書き出す画面 */
export default function VideoAnalysis() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const { state, start, confirmSide, answer, choose, reset, dismissFailure } =
    useVideoAnalysis();
  const { stage, file, result } = state;
  const judged = useMemo(
    () => (state.scan ? judgedNotes(state.scan) : null),
    [state.scan],
  );
  const busy =
    stage === "layout" ||
    stage === "confirm" ||
    stage === "scan" ||
    stage === "chart" ||
    stage === "analyze";
  // 解析中・結果の画面では、プライバシーの一文と α版の注意（畳んだもの）を作業の下に置く
  const notes = (
    <Flex direction="col" gap={4}>
      <PrivacyNote />
      <AlphaNotice folded />
    </Flex>
  );

  return (
    <Flex direction="col" gap={6}>
      {/* 読み込む前は、何ができるかと使い方を見せる。α版の注意・プライバシーの一文もその中に出す */}
      {stage === "idle" && <Intro onFile={start} />}
      {busy && file && (
        <StageProgress
          stage={stage}
          progress={state.progress}
          fileName={file.name}
        >
          {stage === "confirm" ? (
            <SideConfirm
              side={state.side}
              preview={state.preview}
              onConfirm={confirmSide}
            />
          ) : undefined}
        </StageProgress>
      )}
      {stage === "error" && state.error && (
        <Alert variant="destructive">
          <AlertDescription>{errorText(state.error)}</AlertDescription>
        </Alert>
      )}
      {/* 譜面が見つからなかったとき（動画は読めている）は、曲と難易度を選んでもらう */}
      {stage === "error" && state.scan && (
        <ChartPicker
          candidates={state.candidates}
          current={null}
          judged={judged}
          onChoose={(r) => void choose(r)}
        />
      )}
      {stage === "ready" && result && file && state.scan && (
        <ResultView
          file={file}
          scan={state.scan}
          result={result}
          candidates={state.candidates}
          judged={judged}
          share={state.share}
          onChoose={(r) => void choose(r)}
          onReset={reset}
          notes={notes}
        />
      )}
      {/* 解析を始める前の確認（統計への協力・曲名の読み取りに使うモデルの取得） */}
      <StatsConsentDialog
        open={state.ask?.kind === "stats"}
        onAnswer={answer}
      />
      <FailureDialog failure={state.failure} onClose={dismissFailure} />
      <ModelDialog
        open={state.ask?.kind === "model"}
        progress={state.ask?.kind === "model" ? state.ask.progress : null}
        onAnswer={answer}
      />
      {stage === "error" && (
        <Box asChild self="start">
          <Button variant="ghost" size="sm" onClick={reset}>
            <RotateCcw aria-hidden />
            {t("videoAnalysis.reset")}
          </Button>
        </Box>
      )}
      {/* 結果の画面では、下に留めたボタンの上に置くので ResultView に渡す */}
      {stage !== "idle" && stage !== "ready" && notes}
    </Flex>
  );
}
