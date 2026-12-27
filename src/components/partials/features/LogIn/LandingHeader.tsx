import { useEffect, useState, type CSSProperties } from "react";
import LoginDialog from "@/components/partials/modal/LoginDialog";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  LANDING_IDS,
  currentTarget,
  jumpTo,
  readScene,
  type LandingTarget,
} from "@/lib/landing/navigation";
import type { TranslationKey } from "@/lib/i18n/translations";
import styles from "./header.module.css";

const NAV: { labelKey: TranslationKey; target: LandingTarget }[] = [
  { labelKey: "login.nav.top", target: { at: 0 } },
  { labelKey: "login.nav.dashboard", target: { at: 1.05 } },
  { labelKey: "login.nav.tendency", target: { at: 2.1 } },
  { labelKey: "login.nav.rivals", target: { at: 3.1 } },
  { labelKey: "login.nav.arena", target: { at: 5.1 } },
  { labelKey: "login.nav.logs", target: { at: 6.15 } },
  { labelKey: "login.nav.bpi", target: { id: LANDING_IDS.bpi } },
  { labelKey: "login.nav.features", target: { id: LANDING_IDS.features } },
  { labelKey: "login.nav.sharing", target: { id: LANDING_IDS.sharing } },
  { labelKey: "login.nav.ai", target: { id: LANDING_IDS.ai } },
  { labelKey: "login.nav.login", target: { id: LANDING_IDS.login } },
];
const TARGETS = NAV.map(({ target }) => target);
/** この場面を過ぎたら、最初の画面のログインボタンに代わってヘッダーに出す */
const HEADER_FROM_SCENE = 0.4;

const LandingHeader = () => {
  const { t } = useTranslation();
  const [current, setCurrent] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    const update = () => {
      setCurrent(currentTarget(TARGETS));
      setScrolled(readScene() > HEADER_FROM_SCENE);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <>
      <header className={styles.header} data-on={scrolled}>
        <span className={styles.logo}>
          <svg viewBox="0 0 26 24" fill="#3c83f6" aria-hidden="true">
            <path opacity=".45" d="M0 0h4v24H0z" />
            <path d="M7 7h4v17H7z" />
            <path opacity=".7" d="M14 13h4v11h-4z" />
            <path opacity=".45" d="M21 20h4v4h-4z" />
          </svg>
          BPIM2
        </span>
        <button
          type="button"
          className={styles.signIn}
          onClick={() => setLoginOpen(true)}
        >
          {t("nav.signIn")}
        </button>
        <button
          type="button"
          className={styles.menu}
          aria-label={t("login.nav.menu")}
          aria-expanded={menuOpen}
          aria-controls="landing-nav"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <i />
          <i />
        </button>
      </header>
      <nav
        id="landing-nav"
        className={styles.nav}
        aria-label={t("login.nav.label")}
        data-open={menuOpen}
      >
        {NAV.map(({ labelKey, target }, i) => (
          <button
            key={labelKey}
            type="button"
            style={{ "--i": i } as CSSProperties}
            aria-current={i === current ? "true" : undefined}
            onClick={() => {
              setMenuOpen(false);
              jumpTo(target);
            }}
          >
            <span>{t(labelKey)}</span>
          </button>
        ))}
      </nav>
      <LoginDialog isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
};

export default LandingHeader;
