import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { prefersReducedMotion } from "@/lib/landing/motion";
import { LANDING_IDS } from "@/lib/landing/navigation";
import { startRail } from "@/lib/landing/rail";
import { Title } from "./parts";
import base from "./base.module.css";
import frame from "./rail.module.css";
import styles from "./features.module.css";

const OTHERS = ["lamp", "allScores", "similar", "monthly", "tower"] as const;

type Feature = "ticket" | "video" | "goal" | "option";

const Shot = ({ name, alt }: { name: string; alt: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    data-rise
    className={styles.fill}
    src={`/login/${name}.webp`}
    alt={alt}
    loading="lazy"
  />
);

const FeatureCard = ({
  name,
  wide,
  children,
}: {
  name: Feature;
  wide?: boolean;
  children: ReactNode;
}) => {
  const { t } = useTranslation();
  return (
    <article className={cn(styles.card, wide && styles.wide)}>
      <div className={styles.shot}>{children}</div>
      <h3 className={base.sub}>{t(`login.more.${name}.title`)}</h3>
      <p className={base.text}>{t(`login.more.${name}.desc`)}</p>
    </article>
  );
};

const FeatureRail = () => {
  const { t } = useTranslation();
  const railRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const [rail, pin, row] = [railRef.current, pinRef.current, rowRef.current];
    if (rail && pin && row) return startRail({ rail, pin, row });
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (prefersReducedMotion()) video.controls = true;
    else video.play().catch(() => {});
  }, []);

  return (
    <section
      id={LANDING_IDS.features}
      className={cn(frame.section, styles.section)}
    >
      <div ref={railRef} className={frame.rail}>
        <div ref={pinRef} className={frame.pin}>
          <Title className={frame.title}>{t("login.more.title")}</Title>
          <div ref={rowRef} className={frame.row}>
            <FeatureCard name="ticket">
              <Shot name="tick" alt={t("login.more.ticket.alt")} />
            </FeatureCard>
            <FeatureCard name="video" wide>
              <video
                ref={videoRef}
                data-rise
                className={styles.fill}
                src="/login/stats.mp4"
                poster="/login/stats.webp"
                muted
                loop
                playsInline
                preload="none"
                aria-label={t("login.more.video.alt")}
              />
            </FeatureCard>
            <FeatureCard name="goal" wide>
              <Shot name="goal" alt={t("login.more.goal.alt")} />
            </FeatureCard>
            <FeatureCard name="option">
              <div data-rise>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/login/opt1.webp" alt="" loading="lazy" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/login/opt2.webp"
                  alt={t("login.more.option.alt")}
                  loading="lazy"
                />
              </div>
            </FeatureCard>
            <article className={styles.others}>
              <h3>{t("login.more.others.title")}</h3>
              <ul>
                {OTHERS.map((name) => (
                  <li key={name}>{t(`login.more.others.${name}`)}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureRail;
