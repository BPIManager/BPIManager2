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
    "function A({ className }) { return <div className={className} />; }",
    'import { CLS } from "./x"; const a = <div className={CLS} />;',
    "const { bg } = pick(); const a = <div className={bg} />;",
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
    {
      code: 'const CLS = "flex gap-2"; const a = <div className={CLS} />;',
      errors: [{ messageId: "direct" }],
    },
    {
      code: 'function A({ up }) { const c = up ? "text-bpim-success" : "text-bpim-danger"; return <span className={c} />; }',
      errors: [{ messageId: "direct" }],
    },
    {
      code: 'const MAP = { a: "bg-red-500" }; const x = <i className={MAP[k]} />;',
      errors: [{ messageId: "direct" }],
    },
    {
      code: 'const color = (v) => (v > 0 ? "text-bpim-primary" : ""); const x = <i className={color(1)} />;',
      errors: [{ messageId: "direct" }],
    },
    {
      code: 'const A = ({ v }) => { const c = "p-2"; return <i className={cn(c, v)} />; };',
      errors: [{ messageId: "direct" }],
    },
  ],
});
