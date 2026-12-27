import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { playWhileVisible, prefersReducedMotion } from "@/lib/landing/motion";
import { LANDING_IDS } from "@/lib/landing/navigation";
import { ExternalLink, Rich, Title } from "./parts";
import base from "./base.module.css";
import styles from "./sharing.module.css";

const VIEWERS = ["SAMPLE.K", "TESTER7", "PLAYER-E", "GUEST.F"];
/** 途中で承認される人と、最後まで見られない人の番号 */
const APPLICANT = 2;
const STRANGER = 3;

/** 公開 → 非公開（申請が届く → 承認を押す → 承認済み）を繰り返す。at は始まる秒 */
const PHASES = [
  { name: "public", at: 0 },
  { name: "asked", at: 3.4 },
  { name: "pressed", at: 5.3 },
  { name: "approved", at: 5.55 },
] as const;
const LOOP_SECONDS = 9.4;
type Phase = (typeof PHASES)[number]["name"];

const phaseAt = (time: number): Phase =>
  PHASES.findLast(({ at }) => time >= at)?.name ?? "public";

type ViewerState = "visible" | "approved" | "approve" | "hidden";
const viewerState = (viewer: number, phase: Phase): ViewerState => {
  if (phase === "public") return "visible";
  if (viewer === STRANGER) return "hidden";
  return viewer === APPLICANT && phase !== "approved" ? "approve" : "approved";
};

const Key = ({ children }: { children: string }) => (
  <span className={styles.key}>{`"${children}"`}</span>
);
const Num = ({ children }: { children: string }) => (
  <span className={styles.number}>{children}</span>
);
const Str = ({ children }: { children: string }) => (
  <span className={styles.string}>{`"${children}"`}</span>
);

const SharingSection = () => {
  const { t, locale } = useTranslation();
  const viewersRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(0);
  const [phase, setPhase] = useState<Phase>("public");
  const isPublic = phase === "public";

  const seek = (time: number) => {
    timeRef.current = time;
    setPhase(phaseAt(time));
  };

  useEffect(() => {
    const viewers = viewersRef.current;
    if (!viewers || prefersReducedMotion()) return;
    return playWhileVisible(viewers, 0.4, (seconds) =>
      seek((timeRef.current + seconds) % LOOP_SECONDS),
    );
  }, []);

  const choose = (next: "public" | "private") => {
    if (next === "public") return seek(0);
    // 動きを減らす設定では、承認まで済んだ姿だけを見せる
    seek(prefersReducedMotion() ? PHASES[3].at : PHASES[1].at);
  };

  return (
    <section
      id={LANDING_IDS.sharing}
      className={cn(base.section, styles.section)}
    >
      <div className={styles.copy}>
        <Title>{t("login.sharing.title")}</Title>
        <p className={base.text}>
          <Rich>{t("login.sharing.desc")}</Rich>
        </p>
        <p className={base.text}>
          <strong>{t("login.sharing.privateNote")}</strong>
          {(locale === "en" || locale === "ko") && " "}
          {t("login.sharing.rankingNote")}
        </p>
      </div>
      <div>
        <div className={styles.choices}>
          {(["public", "private"] as const).map((value) => {
            const Icon = value === "public" ? Eye : EyeOff;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={isPublic === (value === "public")}
                onClick={() => choose(value)}
              >
                <Icon aria-hidden="true" />
                <b>{t(`login.sharing.${value}`)}</b>
                <span>{t(`login.sharing.${value}.desc`)}</span>
              </button>
            );
          })}
        </div>
        <div ref={viewersRef} className={styles.viewers}>
          <h3>{t(`login.sharing.${isPublic ? "public" : "private"}.who`)}</h3>
          <ul>
            {VIEWERS.map((name, i) => {
              const state = viewerState(i, phase);
              const Icon = state === "hidden" ? Lock : Eye;
              return (
                <li key={name}>
                  <i aria-hidden="true">{name.slice(0, 2)}</i>
                  <span>{name}</span>
                  <b
                    key={state}
                    data-state={state}
                    data-pressed={state === "approve" && phase === "pressed"}
                  >
                    {state !== "approve" && <Icon aria-hidden="true" />}
                    {t(`login.sharing.state.${state}`)}
                  </b>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className={cn(styles.copy, styles.api)}>
        <Title>{t("login.api.title")}</Title>
        <p className={base.text}>{t("login.api.desc")}</p>
        <ExternalLink href="https://bpim2.apidog.io/">
          {t("login.api.btn")}
        </ExternalLink>
      </div>
      <div className={styles.code}>
        <pre>
          {'$ curl "https://bpi2.poyashi.me/api/v2/users/'}
          <Num>abc123uid</Num>
          {'/scores?version=34"'}
        </pre>
        <pre>
          {"{\n  "}
          <Key>error</Key>
          {": false,\n  "}
          <Key>errorMessage</Key>
          {": null,\n  "}
          <Key>body</Key>
          {": [\n    {\n      "}
          <Key>songId</Key>: <Num>588</Num>
          {",\n      "}
          <Key>title</Key>: <Str>AA</Str>
          {",\n      "}
          <Key>difficulty</Key>: <Str>ANOTHER</Str>
          {",\n      "}
          <Key>exScore</Key>: <Num>3575</Num>
          {",\n      "}
          <Key>bpi</Key>: <Num>38.6</Num>
          {",\n      ...\n    },\n    ...\n  ],\n  "}
          <Key>meta</Key>
          {": { ... }\n}"}
        </pre>
      </div>
    </section>
  );
};

export default SharingSection;
