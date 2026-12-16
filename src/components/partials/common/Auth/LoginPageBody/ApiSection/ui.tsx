import { Wrench, BookOpen, ExternalLink } from "lucide-react";
import { SITE_URL } from "@/constants/site/url";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const ApiSection = () => {
  const { t } = useTranslation();
  const API_DOCS_URL = "https://bpim2.apidog.io/";

  return (
    <Flex
      direction="col"
      gap={4}
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-surface-2/30"
      p={6}
      backdropBlur="sm"
    >
      <Flex align="center" gap={4}>
        <Flex
          shrink={0}
          align="center"
          justify="center"
          rounded="xl"
          bg="bpim-primary/10"
          p={3}
          tone="primary"
          shadow="inner"
        >
          <Box as={Wrench} h={6} w={6} />
        </Flex>
        <div>
          <Text textStyle="label" tone="primary">
            {t("login.api.tag")}
          </Text>
          <Text as="h3" textStyle="display" tone="default">
            {t("login.api.title")}
          </Text>
        </div>
      </Flex>

      <Text as="p" textStyle="lead" prose tone="muted">
        {t("login.api.desc")}
      </Text>

      <Box
        overflow="hidden"
        rounded="lg"
        border
        borderColor="bpim-border"
        bg="bpim-surface"
        p={4}
        textStyle="body"
        numeric
        prose
        shadow="inner"
      >
        <Flex direction="col" gap={1}>
          <Flex gap={2}>
            <Text shrink={0} select="none" tone="primary">
              $
            </Text>
            <Text tone="default">
              curl <Text tone="success">GET</Text>{" "}
              {`"${SITE_URL}/api/v1/users/abc123uid/scores?version=32"`}
            </Text>
          </Flex>

          <Text as="pre" mt={2} tone="muted">
            {`[`}
            <br />
            {`  {`}
            <br />
            {`    `}
            <Text tone="info">{`"songId"`}</Text>:{" "}
            <Text tone="danger">1024</Text>,
            <br />
            {`    `}
            <Text tone="info">{`"title"`}</Text>:{" "}
            <Text tone="warning">{`"V"`}</Text>,
            <br />
            {`    `}
            <Text tone="info">{`"difficulty"`}</Text>:{" "}
            <Text tone="warning">{`"ANOTHER"`}</Text>,
            <br />
            {`    `}
            <Text tone="info">{`"exScore"`}</Text>:{" "}
            <Text tone="danger">2805</Text>,
            <br />
            {`    `}
            <Text tone="info">{`"bpi"`}</Text>: <Text tone="danger">52.45</Text>
            ,
            <br />
            {`    ...`}
            <br />
            {`  }, ...`}
            <br />
            {`]`}
          </Text>
        </Flex>

        <Text as="p" px={1} textStyle="caption" tone="muted">
          {t("login.api.note")}
        </Text>
      </Box>

      <Box pt={2}>
        <Flex
          as="a"
          inline
          href={API_DOCS_URL}
          target="_blank"
          rel="noopener noreferrer"
          w={{ base: "full", sm: "auto" }}
          align="center"
          justify="center"
          gap={2}
          rounded="lg"
          border
          borderColor="bpim-primary"
          bg="bpim-primary/10"
          px={6}
          py={3}
          textStyle="heading"
          tone="primary"
          transition="all"
          _hover={{ bg: "bpim-primary", color: "bpim-bg" }}
          _active={{ scale: "[0.98]" }}
        >
          <Box as={BookOpen} h={4} w={4} />
          {t("login.api.btn")}
          <Box as={ExternalLink} ml={1} h={3.5} w={3.5} opacity={60} />
        </Flex>
      </Box>
    </Flex>
  );
};

export default ApiSection;
