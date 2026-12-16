import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ACTIVITY_MOCK, ACTIVITY_COLORS } from "../mocks";
import Box from "@/components/ui/complex/layout/box/box";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export const MockActivityCalendar = () => {
  const { t } = useTranslation();
  return (
    <DashCard gap={4}>
      <Text as="p" textStyle="bodyStrong" tone="muted">
        {t("login.showcase.dist.calendarTitle")}
      </Text>
      <Box overflow="hidden">
        <div
          style={{
            display: "grid",
            gridTemplateRows: "repeat(7, 11px)",
            gridTemplateColumns: "repeat(20, 11px)",
            gridAutoFlow: "column",
            gap: "3px",
          }}
        >
          {ACTIVITY_MOCK.map((level, i) => (
            <Swatch
              paint="data"
              shape="bar"
              as="div"
              display="block"
              key={i}
              style={{
                width: 11,
                height: 11,
                backgroundColor: ACTIVITY_COLORS[level],
              }}
            />
          ))}
        </div>
      </Box>
      <Flex
        align="center"
        justify="end"
        gap={1}
        textStyle="caption"
        tone="muted"
      >
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((v) => (
          <Swatch
            paint="data"
            shape="bar"
            as="div"
            display="block"
            key={v}
            h={2.5}
            w={2.5}
            style={{ backgroundColor: ACTIVITY_COLORS[v] }}
          />
        ))}
        <span>More</span>
      </Flex>
    </DashCard>
  );
};
