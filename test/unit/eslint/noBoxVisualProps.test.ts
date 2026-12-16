import { RuleTester } from "eslint";
import { describe, it } from "vitest";
import rule from "../../../eslint-rules/no-box-visual-props.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: {
    sourceType: "module",
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const FLEX = 'import Flex from "@/components/ui/complex/layout/box/flex";\n';
const TEXT = 'import Text from "@/components/ui/complex/layout/box/text";\n';

tester.run("no-box-visual-props", rule, {
  valid: [
    FLEX + '<Flex direction="col" gap={4} w="full" />',
    FLEX + "<Flex gap={{ base: 2, md: 4 }} disabled onClick={f} />",
    FLEX + '<Flex ml="auto" />',
    FLEX + '<Flex mt={cond ? undefined : "-px"} mb={-0.5} />',
    FLEX + '<Flex pad="lg" padX={{ base: "sm", md: "lg" }} />',
    TEXT + '<Text textStyle="label" tone="muted" numeric truncate />',
    // Box 系以外は対象外
    '<Card p={4} bg="bpim-surface" />',
  ],
  invalid: [
    {
      code: FLEX + "<Flex p={4} />",
      errors: [{ messageId: "visual" }],
    },
    {
      code: TEXT + '<Text fontSize="xs" color="bpim-muted" />',
      errors: [{ messageId: "visual" }, { messageId: "visual" }],
    },
    {
      code: FLEX + '<Flex _hover={{ bg: "bpim-overlay" }} />',
      errors: [{ messageId: "visual" }],
    },
    {
      code: FLEX + "<Flex gap={2.5} />",
      errors: [{ messageId: "gap" }],
    },
    {
      code: FLEX + "<Flex gap={{ base: 2, md: 5 }} />",
      errors: [{ messageId: "gap" }],
    },
    {
      code: FLEX + "<Flex mt={4} />",
      errors: [{ messageId: "margin" }],
    },
  ],
});
