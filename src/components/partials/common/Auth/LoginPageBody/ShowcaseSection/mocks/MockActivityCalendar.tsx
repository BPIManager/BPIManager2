import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ACTIVITY_MOCK, ACTIVITY_COLORS } from "../mocks";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export const MockActivityCalendar = () => {
  const { t } = useTranslation();
  return (
    <DashCard>
      <Text as="p" mb={4} fontSize="xs" fontWeight="bold" color="bpim-muted">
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
            <Box
              key={i}
              rounded="xs"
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
        mt={3}
        align="center"
        justify="end"
        gap={1}
        fontSize="2xs"
        color="bpim-muted"
      >
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((v) => (
          <Box
            key={v}
            h={2.5}
            w={2.5}
            rounded="xs"
            style={{ backgroundColor: ACTIVITY_COLORS[v] }}
          />
        ))}
        <span>More</span>
      </Flex>
    </DashCard>
  );
};
