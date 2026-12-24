/**
 * コード中の Box・Flex・Grid・Text の style props を集め、Tailwind に作らせるクラスを返す（tools/boxSafelist/gen-safelist.ts）。
 * 値は TypeScript の型で決まる範囲（リテラルとその和集合）だけを読む。読めない値はエラーにする
 */
import path from "node:path";
import ts from "typescript";
import {
  classFor,
  STYLE_KEYS,
} from "@/components/ui/complex/layout/box/classes";
import {
  BREAKPOINTS,
  PROPS,
  STATES,
  type PropName,
  type StateKey,
} from "@/components/ui/complex/layout/box/spec";

type Value = string | number | boolean | undefined;
type Shape = { values: Value[] } | { object: Record<string, Shape> };

export interface CollectResult {
  classes: Set<string>;
  errors: string[];
}

/** tsconfig.json の対象から、Box 系の使い方を集める */
export function collectBoxClasses(root: string): CollectResult {
  const configPath = path.join(root, "tsconfig.json");
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
  const files = parsed.fileNames.filter(
    // TypeScript は Windows でも / 区切りで返すので、path.sep と比べる前に揃える
    (f) =>
      f.endsWith(".tsx") &&
      path.normalize(f).includes(`${path.sep}src${path.sep}`),
  );
  const program = ts.createProgram(files, { ...parsed.options, noEmit: true });
  const checker = program.getTypeChecker();
  const classes = new Set<string>();
  const errors: string[] = [];
  // Box の props をそのまま Box へ渡す部品も、同じように集める
  const boxFiles = [
    ...["box.tsx", "flex.tsx", "grid.tsx", "text.tsx"].map(
      (f) => `layout/box/${f}`,
    ),
    "data/swatch/swatch.tsx",
    "layout/surface/surface.tsx",
    "feedback/inline-spinner/inline-spinner.tsx",
    "form/drop-zone/drop-zone.tsx",
    "navigation/text-link/text-link.tsx",
  ].map((f) => path.join(root, "src/components/ui/complex", f));

  const where = (node: ts.Node) => {
    const sf = node.getSourceFile();
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart());
    return `${path.relative(root, sf.fileName)}:${line + 1}`;
  };

  const isBoxTag = (tag: ts.JsxTagNameExpression) => {
    let symbol = checker.getSymbolAtLocation(tag);
    if (!symbol) return false;
    if (symbol.flags & ts.SymbolFlags.Alias)
      symbol = checker.getAliasedSymbol(symbol);
    const file = symbol.declarations?.[0]?.getSourceFile().fileName;
    return !!file && boxFiles.includes(path.resolve(file));
  };

  const fromType = (node: ts.Expression): Value[] | null => {
    const type = checker.getTypeAtLocation(node);
    const parts = type.isUnion() ? type.types : [type];
    const out: Value[] = [];
    for (const t of parts) {
      if (t.isStringLiteral() || t.isNumberLiteral()) out.push(t.value);
      else if (t.flags & ts.TypeFlags.BooleanLiteral)
        out.push(checker.typeToString(t) === "true");
      else if (t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null))
        out.push(undefined);
      else return null;
    }
    return out;
  };

  const evaluate = (node: ts.Expression): Shape | null => {
    if (
      ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node)
    )
      return evaluate(node.expression);
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
      return { values: [node.text] };
    if (ts.isNumericLiteral(node)) return { values: [Number(node.text)] };
    if (
      ts.isPrefixUnaryExpression(node) &&
      node.operator === ts.SyntaxKind.MinusToken &&
      ts.isNumericLiteral(node.operand)
    )
      return { values: [-Number(node.operand.text)] };
    if (node.kind === ts.SyntaxKind.TrueKeyword) return { values: [true] };
    if (node.kind === ts.SyntaxKind.FalseKeyword) return { values: [false] };
    if (ts.isConditionalExpression(node))
      return merge(evaluate(node.whenTrue), evaluate(node.whenFalse));
    if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      if (op === ts.SyntaxKind.AmpersandAmpersandToken)
        return merge({ values: [false] }, evaluate(node.right));
      if (
        op === ts.SyntaxKind.BarBarToken ||
        op === ts.SyntaxKind.QuestionQuestionToken
      )
        return merge(evaluate(node.left), evaluate(node.right));
    }
    if (ts.isObjectLiteralExpression(node)) {
      const object: Record<string, Shape> = {};
      for (const p of node.properties) {
        if (
          !ts.isPropertyAssignment(p) ||
          !(
            ts.isIdentifier(p.name) ||
            ts.isStringLiteral(p.name) ||
            ts.isNumericLiteral(p.name)
          )
        )
          return null;
        const v = evaluate(p.initializer);
        if (!v) return null;
        object[p.name.text] = v;
      }
      return { object };
    }
    const typed = fromType(node);
    return typed ? { values: typed } : null;
  };

  const merge = (a: Shape | null, b: Shape | null): Shape | null => {
    if (!a || !b) return null;
    if ("values" in a && "values" in b)
      return { values: [...a.values, ...b.values] };
    if ("object" in a && "object" in b) {
      const object: Record<string, Shape> = { ...a.object };
      for (const [k, v] of Object.entries(b.object)) {
        const m = object[k] ? merge(object[k], v) : v;
        if (!m) return null;
        object[k] = m;
      }
      return { object };
    }
    // 片方が false/undefined だけなら、もう片方の形を使う
    const empty = (s: Shape) =>
      "values" in s && s.values.every((v) => v === false || v === undefined);
    if (empty(a)) return b;
    if (empty(b)) return a;
    return null;
  };

  const add = (name: string, shape: Shape, variant: string, node: ts.Node) => {
    if (!(name in PROPS))
      return errors.push(`${where(node)} ${name} は style prop ではありません`);
    if ("values" in shape) {
      for (const v of shape.values) {
        const c = classFor(name as PropName, v, variant);
        if (c) classes.add(c);
      }
      return;
    }
    if (variant !== "")
      return errors.push(
        `${where(node)} ${name} の状態の中で画面幅ごとの値は使えません`,
      );
    for (const [bp, s] of Object.entries(shape.object)) {
      if (
        bp !== "base" &&
        !(BREAKPOINTS as readonly string[]).includes(bp) &&
        !/^(@|max-)/.test(bp)
      )
        return errors.push(
          `${where(node)} ${name} の ${bp} は画面幅ではありません`,
        );
      add(name, s, bp === "base" ? "" : bp, node);
    }
  };

  const visitAttributes = (attrs: ts.JsxAttributes) => {
    for (const attr of attrs.properties) {
      if (!ts.isJsxAttribute(attr) || !ts.isIdentifier(attr.name)) continue;
      const name = attr.name.text;
      if (!STYLE_KEYS.has(name)) continue;
      const init = attr.initializer;
      const shape: Shape | null = !init
        ? { values: [true] }
        : ts.isStringLiteral(init)
          ? { values: [init.text] }
          : ts.isJsxExpression(init) && init.expression
            ? evaluate(init.expression)
            : null;
      if (!shape) {
        errors.push(
          `${where(attr)} ${name} の値を読めません。リテラルか、リテラルの和集合の型にしてください（動く値は style で渡す）`,
        );
        continue;
      }
      if (name.startsWith("_")) {
        if (!("object" in shape)) {
          errors.push(`${where(attr)} ${name} はオブジェクトで書きます`);
          continue;
        }
        for (const [prop, s] of Object.entries(shape.object))
          add(prop, s, STATES[name as StateKey], attr);
      } else add(name, shape, "", attr);
    }
  };

  for (const sf of program.getSourceFiles()) {
    if (!files.includes(sf.fileName)) continue;
    const visit = (node: ts.Node) => {
      if (
        (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
        isBoxTag(node.tagName)
      )
        visitAttributes(node.attributes);
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  return { classes, errors };
}

/** safelist の CSS（@source inline の並び） */
export function renderSafelist(classes: Iterable<string>): string {
  const sorted = [...new Set(classes)].sort();
  const lines: string[] = [];
  for (let i = 0; i < sorted.length; i += 100)
    lines.push(
      `@source inline(${JSON.stringify(sorted.slice(i, i + 100).join(" "))});`,
    );
  return `/* pnpm gen-box-safelist が Box・Flex・Grid・Text の props から作る。手で書き換えない */\n${lines.join("\n")}\n`;
}
