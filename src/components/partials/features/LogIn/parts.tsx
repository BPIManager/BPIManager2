import { Fragment, useState, type ReactNode } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import EmailLoginModal from "@/components/partials/modal/EmailLogin";
import {
  GoogleIcon,
  LineIcon,
  XIcon,
} from "@/components/partials/common/Auth/ProviderIcons";
import { cn } from "@/lib/utils";
import { authActions } from "@/lib/firebase/auth";
import { useTranslation } from "@/hooks/common/useTranslation";
import base from "./base.module.css";

const TERMS_URL =
  "https://www.notion.so/BPIM2-3239989ca87a809f8058dc9736f0e197";

/** 見出し。「|」で折り返す位置を示し、改行文字では必ず改行する */
export const Title = ({
  as: Tag = "h2",
  className,
  children,
}: {
  as?: "h1" | "h2";
  className?: string;
  children: string;
}) => (
  <Tag className={cn(base.title, className)}>
    {children.split("\n").map((line, i) => (
      <Fragment key={line}>
        {i > 0 && <br />}
        {line.split("|").map((phrase) => (
          <span key={phrase} className={base.phrase}>
            {phrase}
          </span>
        ))}
      </Fragment>
    ))}
  </Tag>
);

const RICH = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)|\|(.+?)\|/g;

/** 訳文の中の **強調**・[文字](links の名前)・|途中で折り返さない語| を要素に変える */
export const Rich = ({
  children,
  links = {},
}: {
  children: string;
  links?: Record<string, string>;
}) => {
  const out: ReactNode[] = [];
  let end = 0;
  for (const match of children.matchAll(RICH)) {
    const [whole, strong, label, link, phrase] = match;
    const key = match.index;
    out.push(children.slice(end, key));
    if (strong) out.push(<strong key={key}>{strong}</strong>);
    else if (phrase)
      out.push(
        <span key={key} className={base.phrase}>
          {phrase}
        </span>,
      );
    else
      out.push(
        <a key={key} href={links[link]} target="_blank" rel="noopener">
          {label}
        </a>,
      );
    end = key + whole.length;
  }
  return [...out, children.slice(end)];
};

export const ExternalLink = ({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) => (
  <a className={base.link} href={href} target="_blank" rel="noopener">
    {children}
    <ArrowUpRight aria-hidden="true" />
  </a>
);

/** 認証の小窓を閉じただけのときも reject するので、失敗は握りつぶす */
const signIn = (action: () => Promise<unknown>) => () => {
  action().catch(() => {});
};

export const LoginOptions = () => {
  const { t } = useTranslation();
  const [emailOpen, setEmailOpen] = useState(false);
  return (
    <div className={base.login}>
      <button
        type="button"
        className={cn(base.button, base.google, base.wide)}
        onClick={signIn(authActions.signInWithGoogle)}
      >
        <GoogleIcon />
        {t("login.btnGoogle")}
      </button>
      <button
        type="button"
        className={base.button}
        onClick={signIn(authActions.signInWithTwitter)}
      >
        <XIcon />X
      </button>
      <button
        type="button"
        className={base.button}
        onClick={signIn(authActions.signInWithLINE)}
      >
        <LineIcon />
        LINE
      </button>
      <button
        type="button"
        className={cn(base.button, base.wide)}
        onClick={() => setEmailOpen(true)}
      >
        <Mail aria-hidden="true" />
        {t("login.btnEmail")}
      </button>
      <small className={base.terms}>
        {t("loginTerms.prefix")}
        <a href={TERMS_URL} target="_blank" rel="noopener">
          {t("loginTerms.link")}
        </a>
        {t("loginTerms.suffix")}
      </small>
      <EmailLoginModal
        open={emailOpen}
        onOpenChange={setEmailOpen}
        mode="login"
      />
    </div>
  );
};
