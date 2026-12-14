import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import { RIVAL_ROWS } from "../mocks";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

export const MockRivalBars = () => {
  const { t } = useTranslation();
  return (
    <DashboardCard>
      <Inline gap="none" align="center" justify="between" marginBottom="xl">
        <Text
          variant="inherit"
          as="h3"
          size="xs"
          weight="bold"
          color="muted"
          transform="uppercase"
        >
          {t("login.showcase.rivals.chartTitle")}
        </Text>
        <Inline textSize="10px" gap="lg" align="center">
          <Inline gap="xs" align="center">
            <div className="h-2 w-2 rounded-sm bg-bpim-primary" />
            <Text variant="inherit" color="primary">
              WIN
            </Text>
          </Inline>
          <Inline gap="xs" align="center">
            <div className="h-2 w-2 rounded-sm bg-bpim-overlay" />
            <Text variant="inherit" color="muted">
              DRAW
            </Text>
          </Inline>
          <Inline gap="xs" align="center">
            <div className="h-2 w-2 rounded-sm bg-bpim-danger" />
            <Text variant="inherit" color="danger">
              LOSE
            </Text>
          </Inline>
        </Inline>
      </Inline>
      <Stack gap="xl">
        {RIVAL_ROWS.map((r, idx) => {
          const winRate = (r.win / r.total) * 100;
          const drawRate = (r.draw / r.total) * 100;
          const loseRate = (r.lose / r.total) * 100;
          return (
            <Stack key={idx} gap="xs">
              <Inline gap="none" align="center" justify="between">
                <Text variant="strong-small">{r.name}</Text>
                <Text variant="caption">
                  {r.total}
                  {t("login.showcase.rivals.compareUnit")}
                </Text>
              </Inline>
              <div className="relative h-4.5 w-full overflow-hidden rounded-sm bg-bpim-surface-2/60">
                <Inline height="full" gap="none" align="stretch" fullWidth>
                  <div
                    className="relative h-full bg-bpim-primary"
                    style={{ width: `${winRate}%` }}
                  >
                    {winRate > 10 && (
                      <Inline
                        height="full"
                        gap="none"
                        align="center"
                        justify="center"
                      >
                        <Text
                          variant="inherit"
                          size="10px"
                          weight="bold"
                          color="white"
                        >
                          {r.win}
                        </Text>
                      </Inline>
                    )}
                  </div>
                  <div
                    className="relative h-full bg-bpim-overlay"
                    style={{ width: `${drawRate}%` }}
                  />
                  <div
                    className="relative h-full flex-1 bg-bpim-danger"
                    style={{ width: `${loseRate}%` }}
                  >
                    {loseRate > 10 && (
                      <Inline
                        height="full"
                        gap="none"
                        align="center"
                        justify="center"
                      >
                        <Text
                          variant="inherit"
                          size="10px"
                          weight="bold"
                          color="white"
                        >
                          {r.lose}
                        </Text>
                      </Inline>
                    )}
                  </div>
                </Inline>
              </div>
            </Stack>
          );
        })}
      </Stack>
    </DashboardCard>
  );
};
