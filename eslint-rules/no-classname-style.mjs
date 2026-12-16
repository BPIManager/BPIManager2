/**
 * partials・pages で className に見た目のクラスを直書きしたら警告する。
 * 見た目は src/components/ui/ の部品に書き、画面側は部品を組み合わせる（.claude/rules/components.md）。
 */
const hasLiteral = (node) => {
  if (!node) return false;
  switch (node.type) {
    case "Literal":
      return typeof node.value === "string" && node.value.trim() !== "";
    case "TemplateLiteral":
      return node.quasis.some((q) => q.value.cooked.trim() !== "");
    case "JSXExpressionContainer":
      return hasLiteral(node.expression);
    case "ConditionalExpression":
      return hasLiteral(node.consequent) || hasLiteral(node.alternate);
    case "LogicalExpression":
      return hasLiteral(node.left) || hasLiteral(node.right);
    case "ArrayExpression":
      return node.elements.some(hasLiteral);
    case "CallExpression":
      // cva の xxxVariants({ size: "lg" }) は ui の部品が決めた見た目を選ぶだけなので許す
      if (node.callee.type === "Identifier" && /Variants$/.test(node.callee.name)) return false;
      return node.arguments.some(hasLiteral);
    case "ObjectExpression":
      return node.properties.some((p) => p.type === "Property" && (p.key.type === "Literal" || p.computed === false));
    default:
      return false;
  }
};

/** @type {import("eslint").Rule.RuleModule} */
const rule = {
  meta: {
    type: "suggestion",
    docs: { description: "画面側（partials・pages）で className に見た目を直書きしない" },
    schema: [],
    messages: {
      direct:
        "見た目のクラスを直書きしています。ui/complex の部品（DashCard・CardHeader・Notice 等）を使うか、部品を作ってそちらに書いてください。",
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.type !== "JSXIdentifier" || node.name.name !== "className") return;
        if (hasLiteral(node.value)) context.report({ node, messageId: "direct" });
      },
    };
  },
};

export default rule;
