import type { ReactNode } from "react";
import Fireworks from "react-canvas-confetti/dist/presets/fireworks";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

interface Props {
  icon: ReactNode;
  title: string;
  subtitle: string;
  showFireworks: boolean;
  children?: ReactNode;
  actions: ReactNode;
}

const ResultModalShell = ({
  icon,
  title,
  subtitle,
  showFireworks,
  children,
  actions,
}: Props) => {
  return (
    <Inline
      position="fixed"
      inset="0"
      zIndex="1000"
      backdropBlur="sm"
      background="background-translucent"
      gap="none"
      align="center"
      justify="center"
      padding="xl"
    >
      {showFireworks && (
        <Fireworks
          autorun={{ speed: 2, duration: 1500 }}
          style={{
            position: "fixed",
            inset: 0,
            width: "100%",
            height: "100%",
            zIndex: 1001,
            pointerEvents: "none",
          }}
        />
      )}

      <Stack asChild align="center">
        <div className="relative z-1002 w-full max-w-100 gap-7 rounded-2xl border border-bpim-border bg-bpim-surface-2 p-8 text-center shadow-2xl">
          <Inline
            height="20"
            width="20"
            background="primary-soft"
            foreground="primary"
            gap="none"
            align="center"
            justify="center"
            radius="full"
          >
            {icon}
          </Inline>

          <Stack gap="xs">
            <Text
              variant="inherit"
              as="h2"
              size="xl"
              weight="black"
              color="text"
              tracking="tight"
              transform="uppercase"
            >
              {title}
            </Text>
            <Text
              variant="inherit"
              as="p"
              size="sm"
              weight="bold"
              color="muted"
            >
              {subtitle}
            </Text>
          </Stack>

          {children}

          <Stack gap="lg" fullWidth>
            {actions}
          </Stack>
        </div>
      </Stack>
    </Inline>
  );
};

export default ResultModalShell;
