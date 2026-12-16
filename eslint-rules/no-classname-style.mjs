/**
 * partials・pages で className に見た目のクラスを直書きしたら警告する。
 * 見た目は src/components/ui/ の部品に書き、画面側は部品を組み合わせる（.claude/rules/components.md）。
 */
/** 関数の本体から return の値を集める（入れ子の関数の中は見ない） */
const returnValues = (fn) => {
  if (fn.body.type !== "BlockStatement") return [fn.body];
  const out = [];
  const walk = (n) => {
    if (!n || typeof n.type !== "string") return;
    if (/Function/.test(n.type)) return;
    if (n.type === "ReturnStatement") return void out.push(n.argument);
    for (const [k, v] of Object.entries(n)) {
      if (k === "parent") continue;
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v.type === "string") walk(v);
    }
  };
  fn.body.body.forEach(walk);
  return out;
};

const makeHasLiteral = (sourceCode) => {
  /** 同じファイルの const・関数に入れたクラスもたどる（変数に入れて lint を避ける書き方も見つける） */
  const resolve = (id, seen) => {
    if (seen.has(id.name)) return null;
    seen.add(id.name);
    let scope = sourceCode.getScope(id);
    while (scope) {
      const v = scope.set.get(id.name);
      if (v) {
        const def = v.defs[0];
        if (!def) return null;
        if (def.type === "Variable" && def.node.id.type === "Identifier")
          return def.node.init;
        if (def.type === "FunctionName") return def.node;
        return null;
      }
      scope = scope.upper;
    }
    return null;
  };

  const hasLiteral = (node, seen = new Set()) => {
    if (!node) return false;
    switch (node.type) {
      case "Literal":
        return typeof node.value === "string" && node.value.trim() !== "";
      case "TemplateLiteral":
        return (
          node.quasis.some((q) => q.value.cooked.trim() !== "") ||
          node.expressions.some((e) => hasLiteral(e, seen))
        );
      case "JSXExpressionContainer":
        return hasLiteral(node.expression, seen);
      case "ConditionalExpression":
        return (
          hasLiteral(node.consequent, seen) || hasLiteral(node.alternate, seen)
        );
      case "LogicalExpression":
        return hasLiteral(node.left, seen) || hasLiteral(node.right, seen);
      case "ArrayExpression":
        return node.elements.some((e) => hasLiteral(e, seen));
      case "Identifier":
        return hasLiteral(resolve(node, seen), seen);
      case "MemberExpression": {
        const obj =
          node.object.type === "Identifier" ? resolve(node.object, seen) : null;
        if (!obj) return false;
        if (obj.type === "ObjectExpression")
          return obj.properties.some(
            (p) => p.type === "Property" && hasLiteral(p.value, seen),
          );
        if (obj.type === "ArrayExpression") return hasLiteral(obj, seen);
        return false;
      }
      case "ArrowFunctionExpression":
      case "FunctionExpression":
      case "FunctionDeclaration":
        return returnValues(node).some((r) => hasLiteral(r, seen));
      case "CallExpression":
        // cva の xxxVariants({ size: "lg" }) は ui の部品が決めた見た目を選ぶだけなので許す
        if (
          node.callee.type === "Identifier" &&
          /Variants$/.test(node.callee.name)
        )
          return false;
        if (
          node.callee.type === "Identifier" &&
          node.callee.name !== "cn" &&
          hasLiteral(node.callee, seen)
        )
          return true;
        return node.arguments.some((a) => hasLiteral(a, seen));
      case "ObjectExpression":
        return node.properties.some(
          (p) =>
            p.type === "Property" &&
            (p.key.type === "Literal" || p.computed === false),
        );
      default:
        return false;
    }
  };
  return hasLiteral;
};

/** @type {import("eslint").Rule.RuleModule} */
const rule = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "画面側（partials・pages）で className に見た目を直書きしない",
    },
    schema: [],
    messages: {
      direct:
        "見た目のクラスを直書きしています。ui/complex の部品（DashCard・CardHeader・Notice 等）を使うか、部品を作ってそちらに書いてください。",
    },
  },
  create(context) {
    const hasLiteral = makeHasLiteral(context.sourceCode);
    return {
      JSXAttribute(node) {
        if (
          node.name.type !== "JSXIdentifier" ||
          node.name.name !== "className"
        )
          return;
        if (hasLiteral(node.value))
          context.report({ node, messageId: "direct" });
      },
    };
  },
};

export default rule;
