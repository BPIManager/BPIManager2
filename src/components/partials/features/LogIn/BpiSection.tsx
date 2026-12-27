import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { startBpiDemo } from "@/lib/landing/bpiDemo";
import { LANDING_IDS } from "@/lib/landing/navigation";
import { Title } from "./parts";
import base from "./base.module.css";
import styles from "./bpi.module.css";

const STEPS = [1, 2, 3, 4] as const;

const BpiSection = () => {
  const { t, tFormat } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const numbersRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const goRef = useRef<(step: number) => void>(() => {});
  const [step, setStep] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const cells = numbersRef.current?.querySelectorAll("span, b") ?? [];
    const bars = section.querySelectorAll<HTMLElement>("[data-bar]");
    const withUnit = (key: "points" | "songs" | "place") => (n: number) =>
      tFormat(`login.bpi.label.${key}`, { n });
    const demo = startBpiDemo({
      canvas,
      labels: {
        aaScore: t("login.bpi.label.aaScore"),
        rank: t("login.bpi.label.rank"),
        played: t("login.bpi.label.played"),
        totalBpi: t("login.bpi.label.totalBpi"),
        average: t("login.bpi.label.average"),
        around50: t("login.bpi.label.around50"),
        best: t("login.bpi.label.best"),
        mine: t("login.bpi.label.mine"),
        onePoint: t("login.bpi.label.onePoint"),
        perPoint: t("login.bpi.label.perPoint"),
        points: withUnit("points"),
        songs: withUnit("songs"),
        place: withUnit("place"),
      },
      // 毎フレーム変わる数字とバーは、React を通さずに書き換える
      onFrame: (current, progress, numbers) => {
        setStep(current);
        numbers.forEach((value, i) => {
          if (cells[i].textContent !== value) cells[i].textContent = value;
        });
        bars.forEach((bar) => {
          const i = Number(bar.dataset.bar);
          const v = i === current ? progress : Number(i < current);
          bar.style.setProperty("--v", String(v));
        });
      },
    });
    goRef.current = demo.go;
    return demo.stop;
  }, [t, tFormat]);

  return (
    <section
      ref={sectionRef}
      id={LANDING_IDS.bpi}
      className={cn(base.section, styles.section)}
    >
      <div className={styles.lead}>
        <Title>{t("login.nav.bpi")}</Title>
        <p className={base.text}>{t("login.bpi.lead")}</p>
      </div>
      <div className={styles.progress} aria-hidden="true">
        {STEPS.map((n) => (
          <i key={n} data-bar={n - 1} />
        ))}
      </div>
      <ol className={styles.steps}>
        {STEPS.map((n) => (
          <li key={n}>
            <button
              type="button"
              aria-current={step === n - 1 ? "step" : undefined}
              onClick={() => goRef.current(n - 1)}
            >
              <i data-bar={n - 1} />
              <b>{t(`login.bpi.step${n}.title`)}</b>
              <span>{t(`login.bpi.step${n}.desc`)}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className={styles.demo}>
        <div ref={numbersRef} className={styles.numbers} aria-hidden="true">
          <div>
            <span />
            <b />
          </div>
          <div>
            <span />
            <b />
          </div>
        </div>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          role="img"
          aria-label={t("login.bpi.canvas")}
        />
      </div>
    </section>
  );
};

export default BpiSection;
