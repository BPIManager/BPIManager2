import { RuleTester } from "eslint";
import { describe, it } from "vitest";
import rule from "../../../eslint-rules/no-classname-style.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-classname-style", rule, {
  valid: [
    "<DashCard />",
    "<DashCard className={props.className} />",
    'const x = <div className="" />',
    "<div className={cn(className, isActive)} />",
    '<a className={buttonVariants({ size: "lg" })} />',
  ],
  invalid: [
    {
      code: '<div className="p-4 text-xs" />',
      errors: [{ messageId: "direct" }],
    },
    {
      code: "<div className={`px-2 ${a}`} />",
      errors: [{ messageId: "direct" }],
    },
    {
      code: '<div className={cn("flex", a && "gap-2")} />',
      errors: [{ messageId: "direct" }],
    },
    {
      code: '<div className={a ? "bg-bpim-primary" : undefined} />',
      errors: [{ messageId: "direct" }],
    },
    {
      code: '<a className={cn(buttonVariants(), "p-2")} />',
      errors: [{ messageId: "direct" }],
    },
  ],
});
