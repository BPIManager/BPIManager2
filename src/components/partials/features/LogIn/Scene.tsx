import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { LANDING_IDS, jumpTo } from "@/lib/landing/navigation";
import {
  BURST_CARDS,
  LIFT_CARDS,
  PANES,
  startScene,
} from "@/lib/landing/scene";
import { LoginOptions, Title } from "./parts";
import base from "./base.module.css";
import styles from "./scene.module.css";

const image = (name: string) => `/login/${name}.webp`;

const JUMPS = [
  { labelKey: "login.hero.features", target: { at: 1.05 } },
  { labelKey: "login.nav.bpi", target: { id: LANDING_IDS.bpi } },
] as const;

const CAPTIONS = ["tendency", "rivals", "compare", "arena", "logs"] as const;

/** スクロールに合わせて、1 台のスマホの中を 7 つの場面が進む */
const Scene = () => {
  const { t } = useTranslation();
  const trackRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (trackRef.current) return startScene(trackRef.current);
  }, []);

  return (
    <div ref={trackRef} id={LANDING_IDS.scenes} className={styles.track}>
      <div className={styles.stage}>
        {BURST_CARDS.map(({ y, column }) => (
          <div
            key={`${y}:${column}`}
            data-scene="burst"
            className={cn(styles.card, styles.behind)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image("dash")} alt="" />
          </div>
        ))}

        <div data-scene="text" className={styles.say}>
          <Title as="h1">{t("login.hero.title")}</Title>
          <p className={base.text}>{t("login.subTitle")}</p>
          <LoginOptions />
          <div className={styles.jumps}>
            {JUMPS.map(({ labelKey, target }) => (
              <button
                key={labelKey}
                type="button"
                className={styles.jump}
                onClick={() => jumpTo(target)}
              >
                {t(labelKey)}
                <ArrowDown aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <div data-scene="text" className={cn(styles.say, styles.centered)}>
          <Title>{t("login.scene.dashboard.title")}</Title>
          <p className={base.text}>{t("login.scene.dashboard.desc")}</p>
        </div>
        {CAPTIONS.map((name) => (
          <div key={name} data-scene="text" className={styles.say}>
            <Title>{t(`login.scene.${name}.title`)}</Title>
            <p className={base.text}>{t(`login.scene.${name}.desc`)}</p>
            {name === "arena" && (
              <p className={styles.share}>
                <b>60〜80%</b>
                <span>{t("login.scene.arena.share")}</span>
              </p>
            )}
          </div>
        ))}

        <div data-scene="camera" className={styles.camera}>
          <div data-scene="phone" className={styles.phone}>
            <div className={styles.screen}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={styles.appHeader} src={image("head")} alt="" />
              <div className={styles.view}>
                {PANES.map((name) => (
                  <div key={name} data-scene="pane" className={styles.pane}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image(name)}
                      alt={t(
                        `login.scene.${name === "dash" ? "dashboard" : name}.alt`,
                      )}
                    />
                    {name === "dash" && (
                      /* 最初に大きく映る先頭だけ、粗く見えない解像度の画像を重ねる */
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={image("hero")} alt="" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {LIFT_CARDS.map(({ y, pane }) => (
          <div
            key={`${pane}:${y}`}
            data-scene="lift"
            className={styles.card}
            aria-hidden="true"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image(PANES[pane])} alt="" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Scene;
