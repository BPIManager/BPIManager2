import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { MCP_GUIDE_PATH } from "@/constants/mcp/guide";
import { SITE_URL } from "@/constants/site/url";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  NARROW_PX,
  clamp01,
  playWhileVisible,
  prefersReducedMotion,
} from "@/lib/landing/motion";
import { LANDING_IDS } from "@/lib/landing/navigation";
import { ExternalLink, Title } from "./parts";
import { SongTalk, StatsTalk } from "./AiTalks";
import base from "./base.module.css";
import styles from "./ai.module.css";

const TALKS = ["song", "stats"] as const;
type Talk = (typeof TALKS)[number];

/** 質問を打ち終える秒と、送る秒 */
const TYPED_AT = 1.8;
const SENT_AT = 2.2;
/** 答えが出そろってから次の会話へ移るまでを含む長さ */
const LENGTH: Record<Talk, number> = { song: 13.6, stats: 13 };
const ALL_SHOWN = 99;
/** 描き直す細かさ（秒） */
const STEP = 0.05;

/** AI との会話の見本。質問を打つ → 道具を使う → 答えが順に出る */
const Chat = () => {
  const { t } = useTranslation();
  const chatRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(0);
  const talkRef = useRef<Talk>("song");
  const [talk, setTalk] = useState<Talk>("song");
  const [time, setTime] = useState(0);

  const seek = (next: Talk, seconds: number) => {
    talkRef.current = next;
    timeRef.current = seconds;
    setTalk(next);
    setTime(Math.round(seconds / STEP) * STEP);
  };
  // スマホでは入力欄が画面の外にあるので、送ったところから始める
  const startTime = () => {
    if (prefersReducedMotion()) return ALL_SHOWN;
    return window.innerWidth <= NARROW_PX ? SENT_AT : 0;
  };

  useEffect(() => {
    // 動きの設定と画面幅は、描画後にしか分からない
    // eslint-disable-next-line react-hooks/set-state-in-effect
    seek("song", startTime());
    const chat = chatRef.current;
    if (!chat || prefersReducedMotion()) return;
    return playWhileVisible(chat, 0.25, (seconds) => {
      const current = talkRef.current;
      const next = timeRef.current + seconds;
      if (next < LENGTH[current]) seek(current, next);
      else seek(current === "song" ? "stats" : "song", startTime());
    });
  }, []);

  const question = t(`login.ai.${talk}.question`);
  const typed =
    time > SENT_AT
      ? ""
      : question.slice(
          0,
          Math.floor(clamp01(time / TYPED_AT) * question.length),
        );

  const talks: Record<Talk, (now: number) => ReactNode> = {
    song: (now) => <SongTalk now={now} />,
    stats: (now) => <StatsTalk now={now} />,
  };

  return (
    <div ref={chatRef} className={styles.chat}>
      <div className={styles.tabs}>
        {TALKS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === talk}
            onClick={() => seek(name, startTime())}
          >
            {t(`login.ai.${name}.tab`)}
          </button>
        ))}
      </div>
      <div className={styles.talks}>
        {TALKS.map((name) => (
          <div key={name} className={styles.talk} data-on={name === talk}>
            {talks[name](name === talk ? time : 0)}
          </div>
        ))}
      </div>
      <div className={styles.ask} data-typing={typed !== ""} aria-hidden="true">
        {typed || t("login.ai.placeholder")}
      </div>
    </div>
  );
};

const AiSection = () => {
  const { t } = useTranslation();
  return (
    <section id={LANDING_IDS.ai} className={cn(base.section, styles.section)}>
      <div className={styles.copy}>
        <Title>{t("login.ai.title")}</Title>
        <p className={base.text}>{t("login.ai.desc")}</p>
        <ExternalLink href={`${SITE_URL}${MCP_GUIDE_PATH}`}>
          {t("login.ai.btn")}
        </ExternalLink>
      </div>
      <Chat />
    </section>
  );
};

export default AiSection;
