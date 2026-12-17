import { RuleTester } from "eslint";
import { describe, it } from "vitest";
import rule from "../../../eslint-rules/stories-location.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester();

// ファイルの場所による絞り込みは eslint.config.mjs の files/ignores が担うため、ルール自体は対象ファイルを常に報告する
tester.run("stories-location", rule, {
  valid: [],
  invalid: [
    {
      code: "export default { title: 'X' };",
      filename: "src/components/partials/common/Foo/Foo.stories.tsx",
      errors: [{ messageId: "misplaced" }],
    },
  ],
});
