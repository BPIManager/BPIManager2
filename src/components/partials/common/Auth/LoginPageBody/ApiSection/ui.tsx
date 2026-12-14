import { Wrench, BookOpen, ExternalLink } from "lucide-react";
import { SITE_URL } from "@/constants/site/url";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { CodeBlock } from "@/components/ui/complex/typography/code-block";

const ApiSection = () => {
  const { t } = useTranslation();
  const API_DOCS_URL = "https://bpim2.apidog.io/";

  return (
    <Stack
      background="raised-faint"
      backdropBlur="sm"
      gap="2xl"
      radius="card"
      border="default"
      padding="3xl"
    >
      <Inline gap="xl" align="center">
        <Inline
          background="primary-soft"
          shadow="inner"
          foreground="primary"
          gap="none"
          align="center"
          justify="center"
          noShrink
          radius="card"
          padding="lg"
        >
          <Wrench className="h-6 w-6" />
        </Inline>
        <div>
          <Text
            as="span"
            variant="inherit"
            size="10px"
            weight="black"
            transform="uppercase"
            tracking="display-wide"
            color="primary-soft"
          >
            {t("login.api.tag")}
          </Text>
          <Text
            mdSize="2xl"
            variant="inherit"
            as="h3"
            size="xl"
            weight="bold"
            color="text"
            leading="tight"
          >
            {t("login.api.title")}
          </Text>
        </div>
      </Inline>

      <Text as="p" variant="muted" leading="relaxed">
        {t("login.api.desc")}
      </Text>

      <div className="overflow-hidden rounded-lg border border-bpim-border bg-bpim-surface p-4 font-mono text-[11px] leading-relaxed shadow-inner">
        <Stack gap="xs">
          <Inline gap="md" align="stretch">
            <Text selectNone variant="inherit" color="primary" noShrink>
              $
            </Text>
            <Text variant="inherit" color="text">
              curl{" "}
              <Text variant="inherit" color="success">
                GET
              </Text>{" "}
              {`"${SITE_URL}/api/v1/users/abc123uid/scores?version=32"`}
            </Text>
          </Inline>

          <CodeBlock variant="muted">
            {`[`}
            <br />
            {`  {`}
            <br />
            {`    `}
            <Text variant="inherit" color="info">{`"songId"`}</Text>:{" "}
            <Text variant="inherit" color="danger">
              1024
            </Text>
            ,
            <br />
            {`    `}
            <Text variant="inherit" color="info">{`"title"`}</Text>:{" "}
            <Text variant="inherit" color="warning">{`"V"`}</Text>,
            <br />
            {`    `}
            <Text variant="inherit" color="info">{`"difficulty"`}</Text>:{" "}
            <Text variant="inherit" color="warning">{`"ANOTHER"`}</Text>,
            <br />
            {`    `}
            <Text variant="inherit" color="info">{`"exScore"`}</Text>:{" "}
            <Text variant="inherit" color="danger">
              2805
            </Text>
            ,
            <br />
            {`    `}
            <Text variant="inherit" color="info">{`"bpi"`}</Text>:{" "}
            <Text variant="inherit" color="danger">
              52.45
            </Text>
            ,
            <br />
            {`    ...`}
            <br />
            {`  }, ...`}
            <br />
            {`]`}
          </CodeBlock>
        </Stack>

        <Text
          as="p"
          variant="inherit"
          size="10px"
          color="muted-soft"
          paddingX="xs"
        >
          {t("login.api.note")}
        </Text>
      </div>

      <div className="pt-2">
        <Inline
          asChild
          inline
          align="center"
          justify="center"
          gap="md"
          radius="lg"
          border="default"
          paddingX="3xl"
          paddingY="lg"
        >
          <Text
            href={API_DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            width="full"
            transition="all"
            hoverColor="background"
            className="border-bpim-primary bg-bpim-primary/10 hover:bg-bpim-primary active:scale-[0.98] sm:w-auto"
            variant="inherit"
            as="a"
            size="sm"
            weight="bold"
            color="primary"
          >
            <BookOpen className="h-4 w-4" />
            {t("login.api.btn")}
            <ExternalLink className="ml-1 h-3.5 w-3.5 opacity-60" />
          </Text>
        </Inline>
      </div>
    </Stack>
  );
};

export default ApiSection;
