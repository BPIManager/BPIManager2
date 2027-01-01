import { useMemo } from "react";
import ScreenTour from "@/components/ui/complex/media/screen-tour/screen-tour";
import type { Tour } from "@/components/ui/complex/media/screen-tour/timeline";
import SlideSheet, {
  type Slide,
} from "@/components/ui/complex/overlay/slide-sheet/slide-sheet";
import { useTranslation } from "@/hooks/common/useTranslation";
import RegisterGuides from "./RegisterGuides";
import { INTRO_SLIDES } from "./slides";

interface IntroProps {
  open: boolean;
  /** 終えたあとにプロフィールの入力へ進むか */
  toProfile: boolean;
  onDone: () => void;
}

/** 使い方の紹介。実際の画面を自動で送って見せる */
const Intro = ({ open, toProfile, onDone }: IntroProps) => {
  const { t } = useTranslation();

  const slides = useMemo(
    () =>
      INTRO_SLIDES.map(({ id, label, title, text, tour }): Slide => {
        const base = { id, label: t(label), title: t(title) };
        if (!tour) return { ...base, render: () => <RegisterGuides /> };
        const translated: Tour = {
          ...tour,
          notes: tour.notes?.map(([from, to, x, y, key]) => ({
            from,
            to,
            x,
            y,
            text: t(key),
          })),
        };
        return {
          ...base,
          text: text && t(text),
          render: ({ active, near }) => (
            <ScreenTour
              tour={translated}
              active={active}
              load={near}
              replayLabel={t("intro.replay")}
            />
          ),
        };
      }),
    [t],
  );

  return (
    <SlideSheet
      open={open}
      title={t("intro.title")}
      slides={slides}
      labels={{
        skip: t("intro.skip"),
        prev: t("intro.prev"),
        next: t("intro.next"),
        done: t(toProfile ? "intro.toProfile" : "intro.start"),
      }}
      onDone={onDone}
    />
  );
};

export default Intro;
