import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import NextLink from "next/link";
import { Import, Settings, BookOpenText } from "lucide-react";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const NoDataAlert = () => {
  const { t } = useTranslation();
  const DOCS_URL =
    "https://www.notion.so/BPIM2-32a9989ca87a80829561f4b9618f1d6f";

  return (
    <Box
      asChild
      my={6}
      border={2}
      borderStyle="dashed"
      borderColor="bpim-primary/30"
      bg="bpim-primary/5"
      p={8}
      textAlign="center"
      transition="all"
      _hover={{ borderColor: "bpim-primary/50" }}
    >
      <DashCard>
        <Flex direction="col" align="center">
          <Flex
            position="relative"
            mb={4}
            h={18}
            w={18}
            align="center"
            justify="center"
            overflow="hidden"
            rounded="full"
            bg="bpim-primary/10"
          >
            <LordiconAnimation
              src="/lottie/ghost.json"
              trigger="loop"
              size={40}
            />
          </Flex>

          <Text as="h3" fontSize="xl" fontWeight="black" color="bpim-text">
            {t("dashboard.noData.title")}
          </Text>

          <Text
            as="p"
            mt={3}
            maxW="lg"
            fontSize="sm"
            leading="relaxed"
            color="bpim-muted"
          >
            {t("dashboard.noData.desc")}
          </Text>

          <Text
            as="p"
            mt={3}
            maxW="lg"
            fontSize="xs"
            leading="relaxed"
            color="bpim-muted/80"
          >
            {t("dashboard.noData.desc2")}
          </Text>

          <Grid mt={8} w="full" maxW="2xl" gap={4} cols={{ sm: 2, lg: 3 }}>
            <ActionLink
              href="/import"
              icon={<Box as={Import} h={5} w={5} />}
              title={t("dashboard.noData.import")}
              description={t("dashboard.noData.importDesc")}
            />
            <ActionLink
              href="/settings"
              icon={<Box as={Settings} h={5} w={5} />}
              title={t("dashboard.noData.migrate")}
              description={t("dashboard.noData.migrateDesc")}
            />
            <Flex
              as="a"
              href={DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              group
              direction="col"
              align="center"
              gap={2}
              rounded="xl"
              border
              borderColor="bpim-border"
              bg="bpim-surface-2/40"
              p={4}
              transition="all"
              _hover={{
                bg: "bpim-surface-2",
                ring: 2,
                ringColor: "bpim-info/50",
              }}
            >
              <Box
                color="bpim-info"
                transition="transform"
                _groupHover={{ scale: 110 }}
              >
                <Box as={BookOpenText} h={5} w={5} />
              </Box>
              <Text fontSize="sm" fontWeight="bold" color="bpim-text">
                {t("dashboard.noData.docs")}
              </Text>
              <Text fontSize="2xs" color="bpim-muted" leading="tight">
                {t("dashboard.noData.docsDesc")}
              </Text>
            </Flex>
          </Grid>
        </Flex>
      </DashCard>
    </Box>
  );
};

const ActionLink = ({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) => (
  <Flex
    asChild
    group
    direction="col"
    align="center"
    gap={2}
    rounded="xl"
    border
    borderColor="bpim-border"
    bg="bpim-surface-2/40"
    p={4}
    transition="all"
    _hover={{ bg: "bpim-surface-2", ring: 2, ringColor: "bpim-primary/50" }}
  >
    <NextLink href={href}>
      <Box
        color="bpim-primary"
        transition="transform"
        _groupHover={{ scale: 110 }}
      >
        {icon}
      </Box>
      <Text fontSize="sm" fontWeight="bold" color="bpim-text">
        {title}
      </Text>
      <Text fontSize="2xs" color="bpim-muted" leading="tight">
        {description}
      </Text>
    </NextLink>
  </Flex>
);

export default NoDataAlert;
