/**
 * Box・Flex・Grid・Text の props から、Tailwind に作らせるクラス（src/styles/box-safelist.css）を書き出す。
 * 新しい値を使ったら実行する（test/unit/components/boxSafelist.test.ts が古さを検出する）
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import {
  collectBoxClasses,
  renderSafelist,
} from "@/components/ui/complex/layout/box/collect";

const root = path.resolve(__dirname, "../../../../../..");
const { classes, errors } = collectBoxClasses(root);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
writeFileSync(
  path.join(root, "src/styles/box-safelist.css"),
  renderSafelist(classes),
);
console.log(`box-safelist.css: ${classes.size} classes`);
