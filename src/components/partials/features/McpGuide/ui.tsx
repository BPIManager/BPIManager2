import { useState } from "react";
import { Wrench } from "lucide-react";
import CodeList from "@/components/ui/complex/data/code-list/code-list";
import ConnectPanel from "@/components/ui/complex/form/connect-panel/connect-panel";
import PromptBox from "@/components/ui/complex/form/prompt-box/prompt-box";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import GuideAccordion from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import { CONNECT_GUIDES, CONNECT_TEXT } from "@/constants/mcp/connectGuide";
import {
  GUIDE_TEXT,
  RECIPES,
  TOOL_GROUPS,
  type ToolGroup,
} from "@/constants/mcp/guideContent";
import { TOOL_REFERENCE } from "@/constants/mcp/toolReference";
import type { Locale } from "@/lib/i18n/translations";

interface CopyState {
  /** 直前にコピーした文章 */
  copied: string | null;
  onCopy: (text: string) => void;
}

interface SectionProps {
  locale: Locale;
  copy: CopyState;
}

const Prompt = ({ text, locale, copy }: SectionProps & { text: string }) => (
  <PromptBox
    text={text}
    copied={copy.copied === text}
    copyLabel={GUIDE_TEXT.copy[locale]}
    onCopy={() => copy.onCopy(text)}
  />
);

const Connect = ({ endpoint, locale, copy }: SectionProps & { endpoint: string }) => {
  const [appId, setAppId] = useState(CONNECT_GUIDES[0]!.id);
  const guide = CONNECT_GUIDES.find((g) => g.id === appId) ?? CONNECT_GUIDES[0]!;
  const value = guide.command?.(endpoint) ?? endpoint;
  const copied = copy.copied === value;
  const copyText = guide.command ? CONNECT_TEXT.copyCommand : CONNECT_TEXT.copyUrl;

  return (
    <ConnectPanel
      title={GUIDE_TEXT.title[locale]}
      lead={GUIDE_TEXT.lead[locale]}
      apps={{
        label: CONNECT_TEXT.apps[locale],
        options: CONNECT_GUIDES.map((g) => ({ id: g.id, label: g.label[locale] })),
        value: guide.id,
        onChange: setAppId,
      }}
      field={{
        value,
        copied,
        copyLabel: (copied ? GUIDE_TEXT.copied : copyText)[locale],
        onCopy: () => copy.onCopy(value),
      }}
      steps={guide.steps.map((s) => ({ title: s.title[locale], body: s.body[locale] }))}
      link={guide.link && { ...guide.link, label: guide.link.label[locale] }}
      note={guide.note?.[locale]}
    />
  );
};

const PrivacyCard = ({ locale }: { locale: Locale }) => (
  <DashCard as="section" gap={2}>
    <CardHeader as="h2" title={GUIDE_TEXT.privacyTitle[locale]} />
    <Text as="p" textStyle="lead" tone="muted" prose>
      {GUIDE_TEXT.privacy[locale]}
    </Text>
  </DashCard>
);

/** ツール名を知りたい人向け。普段は要らないので閉じておく */
const AdvancedCard = ({ locale }: { locale: Locale }) => (
  <DashCard as="section" padding="none">
    <GuideAccordion
      value="tools"
      icon={Wrench}
      title={GUIDE_TEXT.advancedTitle[locale]}
      description={GUIDE_TEXT.advancedLead[locale]}
    >
      <CodeList
        items={TOOL_REFERENCE.map((t) => ({
          code: t.tool,
          description: t.description[locale],
        }))}
      />
    </GuideAccordion>
  </DashCard>
);

interface PromptItem {
  title: string;
  prompt: string;
}

/** 左に「できること」、右にその頼み方を並べる。狭い画面では縦に積む */
const PromptSection = ({
  title,
  description,
  items,
  ...props
}: SectionProps & {
  title: string;
  description?: string;
  items: PromptItem[];
}) => (
  <DashCard as="section" gap={4}>
    <CardHeader as="h3" title={title} description={description} />
    <Flex direction="col" gap={4}>
      {items.map((item) => (
        <Grid
          key={item.title}
          cols={{ base: 1, lg: 3 }}
          align={{ lg: "baseline" }}
          gapX={6}
          gapY={1}
        >
          <Text as="h4" textStyle="heading">
            {item.title}
          </Text>
          <Box colSpan={{ lg: 2 }} minW={0}>
            <Prompt text={item.prompt} {...props} />
          </Box>
        </Grid>
      ))}
    </Flex>
  </DashCard>
);

const groupItems = (group: ToolGroup, locale: Locale): PromptItem[] =>
  group.tools.map((t) => ({
    title: t.title[locale],
    prompt: t.prompt[locale],
  }));

const recipeItems = (locale: Locale): PromptItem[] =>
  RECIPES.map((r) => ({ title: r.title[locale], prompt: r.prompt[locale] }));

export const McpGuideUi = ({ endpoint, ...props }: SectionProps & { endpoint: string }) => (
  <Flex direction="col" gap={6}>
    <Connect endpoint={endpoint} {...props} />
    <Flex direction="col" gap={1}>
      <Text as="h2" textStyle="title">
        {GUIDE_TEXT.promptsTitle[props.locale]}
      </Text>
      <Text as="p" textStyle="body" tone="muted">
        {GUIDE_TEXT.placeholderNote[props.locale]}
      </Text>
    </Flex>
    {TOOL_GROUPS.map((group) => (
      <PromptSection
        key={group.id}
        title={group.title[props.locale]}
        items={groupItems(group, props.locale)}
        {...props}
      />
    ))}
    <PromptSection
      title={GUIDE_TEXT.recipesTitle[props.locale]}
      description={GUIDE_TEXT.recipesLead[props.locale]}
      items={recipeItems(props.locale)}
      {...props}
    />
    <PrivacyCard locale={props.locale} />
    <AdvancedCard locale={props.locale} />
  </Flex>
);
