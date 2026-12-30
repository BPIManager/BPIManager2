import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { startBpiDemo, type BpiDemo } from "@/lib/landing/bpiDemo";
import { LANDING_IDS } from "@/lib/landing/navigation";
import { startRail } from "@/lib/landing/rail";
import { Title } from "./parts";
import base from "./base.module.css";
import frame from "./rail.module.css";
import styles from "./bpi.module.css";

const STEPS = [1, 2, 3, 4] as const;

const StepCard = ({
  step,
  isMain,
}: {
  step: (typeof STEPS)[number];
  isMain: boolean;
}) => {
  const { t, tFormat } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const demoRef = useRef<BpiDemo>(null);
  const [isEnded, setIsEnded] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const demo = startBpiDemo({
      canvas,
      step: step - 1,
      onEnd: setIsEnded,
      labels: {
        average: t("login.bpi.label.average"),
        best: t("login.bpi.label.best"),
        perPoint: t("login.bpi.label.perPoint"),
        songBpi: t("login.bpi.label.songBpi"),
        totalBpi: t("login.bpi.label.totalBpi"),
        unplayed: t("login.bpi.label.unplayed"),
        points: (n) => tFormat("login.bpi.label.points", { n }),
        rank: (n) => tFormat("login.bpi.label.rank", { n }),
      },
    });
    demoRef.current = demo;
    return demo.stop;
  }, [step, t, tFormat]);

  // 言語を切り替えて図を作り直したときも、主役なら動かす
  useEffect(() => {
    demoRef.current?.setMain(isMain);
  }, [isMain, t]);

  return (
    <li className={styles.card} data-main={isMain}>
      <div className={styles.copy}>
        <h3 className={base.sub}>{t(`login.bpi.step${step}.title`)}</h3>
        <p className={base.text}>{t(`login.bpi.step${step}.desc`)}</p>
      </div>
      <div className={styles.demo}>
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
        {/* 押した直後もフォーカスを失わないよう、動いている間も要素は残す */}
        <button
          type="button"
          className={styles.replay}
          data-shown={isMain && isEnded}
          aria-disabled={!isEnded}
          tabIndex={isMain && isEnded ? undefined : -1}
          aria-label={t("login.bpi.replay")}
          title={t("login.bpi.replay")}
          onClick={() => isMain && isEnded && demoRef.current?.replay()}
        >
          <RotateCcw aria-hidden />
        </button>
      </div>
    </li>
  );
};

const BpiSection = () => {
  const { t } = useTranslation();
  const railRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLOListElement>(null);
  const [main, setMain] = useState(0);

  useEffect(() => {
    const [rail, pin, row] = [railRef.current, pinRef.current, rowRef.current];
    if (rail && pin && row)
      return startRail({ rail, pin, row, onMain: setMain });
  }, []);

  return (
    <section id={LANDING_IDS.bpi} className={cn(frame.section, styles.section)}>
      <div ref={railRef} className={frame.rail}>
        <div ref={pinRef} className={frame.pin}>
          <Title className={frame.title}>{t("login.nav.bpi")}</Title>
          <p className={cn(base.text, styles.lead)}>{t("login.bpi.lead")}</p>
          <ol ref={rowRef} className={frame.row}>
            {STEPS.map((step, i) => (
              <StepCard key={step} step={step} isMain={i === main} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default BpiSection;
