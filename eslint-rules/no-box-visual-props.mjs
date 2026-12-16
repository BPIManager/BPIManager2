/**
 * partials・pages で Box・Flex・Grid・Text に見た目の props を渡したら警告する（決定記録 0018）。
 * 画面側は並べ方と、文字の textStyle・tone・numeric・prose だけを選ぶ。面・余白・状態は部品に持たせる。
 * svg の fill・stroke（グラフの系列色）と、位置合わせの translate は並べ方として許す。
 */
const BOX_MODULE =
  /\/ui\/complex\/(layout\/box\/(box|flex|grid|text)|layout\/surface\/surface|data\/swatch\/swatch|navigation\/text-link\/text-link)$/;

const VISUAL = new Set(
  `p px py pt pr pb pl divideX divideY divideColor fontSize fontWeight fontFamily color leading italic
  underline noUnderline lineThrough underlineOffset decorationColor tabularNums bg border borderT borderR
  borderB borderL borderX borderY borderColor borderTColor borderRColor borderBColor borderLColor
  borderStyle borderCollapse rounded roundedT roundedR roundedB roundedL roundedTL roundedTR roundedBL
  roundedBR shadow shadowColor ring ringColor ringOffset ringOffsetColor outline outlineColor
  outlineOffset opacity backdropBlur transition duration ease animate scale rotate
  origin brightness fx scaleX scaleY bgClip accent scheme animateIn fadeIn`.split(
    /\s+/,
  ),
);
const MARGIN = new Set(["m", "mx", "my", "mt", "mr", "mb", "ml"]);
const GAP = new Set(["gap", "gapX", "gapY"]);
// アイコンと文字の高さを揃えるための小さなずらし（spacing.md の整列用）と auto だけを許す
const ALIGN_MARGIN = new Set(["auto", "px", "-px", 0.5, 1, -0.5, -1]);
const GAP_STEPS = new Set([0, 0.5, 1, 1.5, 2, 3, 4, 6, 8]);

/** 値に含まれるリテラルを集める（三項演算子・画面幅のオブジェクトの中も見る） */
const literals = (node, out = []) => {
  if (!node) return out;
  switch (node.type) {
    case "Literal":
      out.push(node.value);
      break;
    case "JSXExpressionContainer":
      literals(node.expression, out);
      break;
    case "ConditionalExpression":
      literals(node.consequent, out);
      literals(node.alternate, out);
      break;
    case "LogicalExpression":
      literals(node.right, out);
      break;
    case "ObjectExpression":
      for (const p of node.properties)
        if (p.type === "Property") literals(p.value, out);
      break;
    case "Identifier":
      out.push(node.name === "undefined" ? undefined : Symbol("unknown"));
      break;
    case "UnaryExpression":
      if (node.operator === "-" && node.argument.type === "Literal")
        out.push(-node.argument.value);
      break;
    default:
      out.push(Symbol("unknown"));
  }
  return out;
};

/** @type {import("eslint").Rule.RuleModule} */
const rule = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "画面側（partials・pages）で Box 系に見た目の props を渡さない",
    },
    schema: [],
    messages: {
      visual:
        "`{{name}}` は見た目の props です。文字は textStyle・tone で選び、面・余白・状態は ui/complex の部品に持たせてください（決定記録 0018）。",
      gap: "gap は段（0.5/1/1.5/2/3/4/6/8）の値だけを使います。",
      margin:
        "margin は auto と整列用のずらし（px・0.5・1 とその負の値）だけを使います。兄弟との間隔は親の gap で取ります。",
    },
  },
  create(context) {
    const boxNames = new Set();
    return {
      ImportDeclaration(node) {
        if (!BOX_MODULE.test(node.source.value)) return;
        for (const s of node.specifiers)
          if (s.type === "ImportDefaultSpecifier") boxNames.add(s.local.name);
      },
      JSXOpeningElement(node) {
        if (node.name.type !== "JSXIdentifier" || !boxNames.has(node.name.name))
          return;
        for (const attr of node.attributes) {
          if (
            attr.type !== "JSXAttribute" ||
            attr.name.type !== "JSXIdentifier"
          )
            continue;
          const name = attr.name.name;
          if (MARGIN.has(name)) {
            if (
              !literals(attr.value).every(
                (v) => ALIGN_MARGIN.has(v) || v === undefined || v === false,
              )
            )
              context.report({ node: attr, messageId: "margin" });
            continue;
          }
          if (GAP.has(name)) {
            if (!literals(attr.value).every((v) => GAP_STEPS.has(v)))
              context.report({ node: attr, messageId: "gap" });
            continue;
          }
          if (VISUAL.has(name) || name.startsWith("_"))
            context.report({ node: attr, messageId: "visual", data: { name } });
        }
      },
    };
  },
};

export default rule;
