import Link from "next/link";
import { cn } from "@/lib/utils";
import { arenaDataVersion } from "@/constants/iidx/iidxVersions";
import { useTranslation } from "@/hooks/common/useTranslation";
import { LANDING_IDS } from "@/lib/landing/navigation";
import type { TranslationKey } from "@/lib/i18n/translations";
import { LoginOptions, Rich, Title } from "./parts";
import base from "./base.module.css";
import styles from "./closing.module.css";

/** ログインしていなくても中身を見られるページ */
const OPEN_PAGES: { labelKey: TranslationKey; href: string }[] = [
  { labelKey: "nav.songs", href: "/songs" },
  {
    labelKey: "nav.arenaAverage",
    href: `/metrics/arenaAverage/${arenaDataVersion}?difficultyLevel=12`,
  },
  { labelKey: "nav.aaaChart", href: "/metrics/AAADifficultyTable" },
  { labelKey: "nav.tickets", href: "/tickets" },
  { labelKey: "nav.statistics", href: "/info/stats" },
  { labelKey: "nav.support", href: "/support" },
];

const LINKS = {
  norimiso: "https://norimiso.net/bpi",
  github: "https://github.com/BPIManager/BPIM-bpicalc",
  zubu: "https://x.com/zubububu",
  bpicl: "https://d58q2a0365qe0.cloudfront.net/",
};

const Closing = () => {
  const { t } = useTranslation();
  return (
    <>
      <section
        id={LANDING_IDS.login}
        className={cn(base.section, styles.closing)}
      >
        <Title>{t("login.closing.title")}</Title>
        <LoginOptions />
        <p className={styles.note}>{t("login.closing.sampleNote")}</p>
      </section>
      <footer className={styles.footer}>
        <nav aria-label={t("login.footer.nav")}>
          {OPEN_PAGES.map(({ labelKey, href }) => (
            <Link key={href} href={href}>
              {t(labelKey)}
            </Link>
          ))}
        </nav>
        <div>
          <p>{t("login.footer.trademark")}</p>
          <p>{t("login.footer.unofficial")}</p>
        </div>
        <div>
          {(["bpi", "definition", "bpicl"] as const).map((name) => (
            <p key={name}>
              <Rich links={LINKS}>{t(`login.footer.${name}`)}</Rich>
            </p>
          ))}
        </div>
      </footer>
    </>
  );
};

export default Closing;
