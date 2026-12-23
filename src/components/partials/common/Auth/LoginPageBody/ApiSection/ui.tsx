import { Wrench, BookOpen, ExternalLink } from "lucide-react";
import { SITE_URL } from "@/constants/site/url";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import { Button } from "@/components/ui/button";

const ApiSection = () => {
  const { t } = useTranslation();
  const API_DOCS_URL = "https://bpim2.apidog.io/";

  return (
    <Surface display="flex" padding="xl" direction="col" gap={4}>
      <Flex align="center" gap={4}>
        <Surface
          display="flex"
          variant="accent"
          padding="md"
          shrink={0}
          align="center"
          justify="center"
          tone="primary"
        >
          <Box as={Wrench} h={6} w={6} />
        </Surface>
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

      <Surface
        variant="floating"
        padding="lg"
        overflow="hidden"
        textStyle="body"
        numeric
        prose
      >
        <Flex direction="col" gap={1}>
          <Flex gap={2}>
            <Text shrink={0} select="none" tone="primary">
              $
            </Text>
            <Text tone="default">
              curl <Text tone="success">GET</Text>{" "}
              {`"${SITE_URL}/api/v2/users/abc123uid/scores?version=32"`}
            </Text>
          </Flex>

          <Text as="pre" tone="muted">
            {`{`}
            <br />
            {`  `}
            <Text tone="info">{`"error"`}</Text>:{" "}
            <Text tone="danger">false</Text>,
            <br />
            {`  `}
            <Text tone="info">{`"errorMessage"`}</Text>:{" "}
            <Text tone="danger">null</Text>,
            <br />
            {`  `}
            <Text tone="info">{`"body"`}</Text>: {`[`}
            <br />
            {`    {`}
            <br />
            {`      `}
            <Text tone="info">{`"songId"`}</Text>:{" "}
            <Text tone="danger">1024</Text>,
            <br />
            {`      `}
            <Text tone="info">{`"title"`}</Text>:{" "}
            <Text tone="warning">{`"V"`}</Text>,
            <br />
            {`      `}
            <Text tone="info">{`"difficulty"`}</Text>:{" "}
            <Text tone="warning">{`"ANOTHER"`}</Text>,
            <br />
            {`      `}
            <Text tone="info">{`"exScore"`}</Text>:{" "}
            <Text tone="danger">2805</Text>,
            <br />
            {`      `}
            <Text tone="info">{`"bpi"`}</Text>:{" "}
            <Text tone="danger">52.45</Text>,
            <br />
            {`      ...`}
            <br />
            {`    }, ...`}
            <br />
            {`  ],`}
            <br />
            {`  `}
            <Text tone="info">{`"meta"`}</Text>: {`{ ... }`}
            <br />
            {`}`}
          </Text>
        </Flex>

        <Text as="p" padX="xs" textStyle="caption" tone="muted">
          {t("login.api.note")}
        </Text>
      </Surface>

      <Box padT="sm">
        <Box asChild w={{ base: "full", sm: "auto" }}>
          <Button asChild variant="soft" size="lg">
            <a href={API_DOCS_URL} target="_blank" rel="noopener noreferrer">
              <BookOpen aria-hidden />
              {t("login.api.btn")}
              <Box as={ExternalLink} ml={1} h={3.5} w={3.5} dim="medium" />
            </a>
          </Button>
        </Box>
      </Box>
    </Surface>
  );
};

export default ApiSection;
