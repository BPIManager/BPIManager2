import { useState } from "react";
import dynamic from "next/dynamic";
import AccountSettings from "@/components/partials/modal/AccountSettings";
import { useIntro } from "@/hooks/onboarding/useIntro";

const Intro = dynamic(() => import("@/components/partials/modal/Intro"), {
  ssr: false,
});

/** はじめての人に、使い方の紹介、プロフィールの入力の順に出す */
const Onboarding = () => {
  const { isReady, isOpen, isUnregistered, finish } = useIntro();
  // 閉じる動きを見せるため、一度開いたら残す
  const [hasOpened, setHasOpened] = useState(false);
  if (isOpen && !hasOpened) setHasOpened(true);

  return (
    <>
      {hasOpened && (
        <Intro open={isOpen} toProfile={isUnregistered} onDone={finish} />
      )}
      {isReady && !isOpen && <AccountSettings />}
    </>
  );
};

export default Onboarding;
