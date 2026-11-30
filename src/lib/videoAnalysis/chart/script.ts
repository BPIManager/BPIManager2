import { analysisError } from "@/lib/videoAnalysis/errors";
/**
 * textage の譜面ページに埋め込まれたスクリプトを、実行せずに読む。
 * if / else の分岐を追いながら、代入（sp[1]="..." など）だけを拾う
 */

/** CN（チャージノート）の 1 つ: [レーン（2 本なら 2 桁）, 始点の位置, 長さ, 始点・終点のどちらを数えるか（ビット 1 = 始点、2 = 終点）] */
export type ChargeNote = [number, number, number, number];

export type PageEnv = {
  sp: Map<number, string>;
  ln: Map<number, string>;
  /** 小節 → その小節で始まる CN（1P 側） */
  cn: Map<number, ChargeNote[]>;
  /** 小節 → BPM の変わり目（"BBBpp": 先頭 3 文字が BPM、残りが小節内の位置） */
  tc: Map<number, string[]>;
  vars: Map<string, string | number>;
  gap: number;
};

/** 文字列の外にある { } ; で区切って、文の列にする */
function statements(body: string): string[] {
  const tokens = body.match(/"(?:[^"\\]|\\.)*"|[{};]|[^{};"]+/g) ?? [];
  const out: string[] = [];
  let cur = "";
  for (const t of tokens) {
    if (t === "{" || t === "}" || t === ";") {
      if (cur.trim()) out.push(cur.trim());
      out.push(t);
      cur = "";
    } else cur += t;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** ページの文字列の \" と、HTML の文字参照（&amp; など）を戻す */
function unescape(s: string): string {
  return s
    .replace(/\\(.)/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/** 配列の中身を、文字列の外のカンマで分ける（空の要素も残す） */
function splitTop(body: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inStr = false;
  for (const ch of body) {
    if (ch === '"') inStr = !inStr;
    if (ch === "," && !inStr) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

function evalCond(expr: string, flags: Set<string>): boolean {
  const e = expr.trim();
  if (/^[A-Za-z_]\w*$/.test(e)) return flags.has(e);
  const neg = e.match(/^!\s*([A-Za-z_]\w*)$/);
  if (neg) return !flags.has(neg[1]!);
  // 譜面の選び分け以外の条件（表示用のスクリプトなど）は、通らないものとして扱う
  return false;
}

function assign(s: string, env: PageEnv) {
  if (s === "gap--") {
    env.gap -= 1;
    return;
  }
  // まとめての代入（c1[80]=c1[82]=[[…]]）は、右端の値をそれぞれに入れる
  const chain = s.match(/^((?:\w+\[\s*\d+\s*\]\s*=\s*){2,})([\s\S]+)$/);
  if (chain) {
    const value = chain[2]!;
    for (const target of chain[1]!.match(/\w+\[\s*\d+\s*\]/g) ?? []) assign(`${target}=${value}`, env);
    return;
  }
  // BPM の変わり目: tc[3]=["14264","11296"]
  const tc = s.match(/^tc\[\s*(\d+)\s*\]\s*=\s*\[([\s\S]*)\]$/);
  if (tc) {
    env.tc.set(Number(tc[1]), [...tc[2]!.matchAll(/"([^"]*)"/g)].map((m) => m[1]!));
    return;
  }
  // CN の定義を空にする（難易度ごとに作り直すとき）。2P 側（c2）は使わない
  if (/^c1\s*=\s*\[\s*\]$/.test(s)) {
    env.cn.clear();
    return;
  }
  // CN: c1[63]=[[0,96,32],…]（長さ・フラグは省略されることがある。既定は 30 と 3）。c1[37]=c1[35] のような参照もある
  const cnRef = s.match(/^c1\[\s*(\d+)\s*\]\s*=\s*c1\[\s*(\d+)\s*\]$/);
  if (cnRef) {
    const src = env.cn.get(Number(cnRef[2]));
    if (src) env.cn.set(Number(cnRef[1]), src);
    return;
  }
  const cn = s.match(/^c1\[\s*(\d+)\s*\]\s*=\s*\[([\s\S]*)\]$/);
  if (cn) {
    const list = [...cn[2]!.matchAll(/\[([^\]]*)\]/g)].map((m) => {
      const v = m[1]!.split(",").map((x) => Number(x.trim()));
      return [v[0] ?? 0, v[1] ?? 0, Number.isFinite(v[2]) ? v[2]! : 30, Number.isFinite(v[3]) ? v[3]! : 3] as ChargeNote;
    });
    env.cn.set(Number(cn[1]), list);
    return;
  }
  // 添字に空白が入ることがある（sp[ 2]="…"）
  const arr = s.match(/^(\w+)\[\s*(\d+)\s*\]\s*=\s*([\s\S]*)$/);
  if (arr) {
    const [, name, idx, val] = arr;
    const target = name === "sp" ? env.sp : name === "ln" ? env.ln : null;
    if (!target) return;
    const ref = val!.trim().match(/^(\w+)\[\s*(\d+)\s*\]$/);
    if (ref) {
      const src = ref[1] === "sp" ? env.sp : ref[1] === "ln" ? env.ln : null;
      const v = src?.get(Number(ref[2]));
      if (v !== undefined) target.set(Number(idx), v);
    } else target.set(Number(idx), val!.trim().replace(/^"|"$/g, ""));
    return;
  }
  // sp=[,"…",sp[1],…] のような配列のまとめての代入（先頭は 0 小節目。空の要素は譜面なし）
  const all = s.match(/^(sp|ln)\s*=\s*\[([\s\S]*)\]$/);
  if (all) {
    const target = all[1] === "sp" ? env.sp : env.ln;
    const prev = new Map(target);
    const next = new Map<number, string>();
    splitTop(all[2]!).forEach((raw, i) => {
      const item = raw.trim();
      if (!item) return;
      const ref = item.match(/^(sp|ln)\[\s*(\d+)\s*\]$/);
      const val = ref ? (ref[1] === all[1] ? prev : ref[1] === "sp" ? env.sp : env.ln).get(Number(ref[2])) : item.replace(/^"|"$/g, "");
      if (val !== undefined) next.set(i, val);
    });
    target.clear();
    for (const [k, val] of next) target.set(k, val);
    return;
  }
  const v = s.match(/^(\w+)\s*=\s*([\s\S]*)$/);
  if (v) {
    const raw = v[2]!.trim();
    env.vars.set(v[1]!, /^-?\d+$/.test(raw) ? Number(raw) : unescape(raw.replace(/^"|"$/g, "")));
  }
}

/**
 * 小節長などをまとめて入れる for 文（for(i=51;i<=74;i++)ln[i]=288;）を、1 つずつの代入に開く。
 * 文の区切りの ; が括弧の中にあって、そのままでは文に分けられないため
 */
function expandLoops(body: string): string {
  const loop = /for\s*\(\s*(\w+)\s*=\s*(\d+)\s*;\s*\1\s*(<=?)\s*(\d+)\s*;\s*\1\s*\+\+\s*\)\s*(\w+)\[\s*\1\s*\]\s*=\s*([^;{}]+);/g;
  return body.replace(loop, (_all, _v: string, from: string, op: string, to: string, name: string, val: string) => {
    const last = op === "<=" ? Number(to) : Number(to) - 1;
    const out: string[] = [];
    for (let i = Number(from); i <= last; i++) out.push(`${name}[${i}]=${val.trim()};`);
    return out.join("");
  });
}

/** ページの譜面スクリプトを、指定したフラグ（k = SP、a = ANOTHER など）が真の分岐だけ通して読む */
export function runPage(html: string, flags: Set<string>): PageEnv {
  const m = html.match(/<script type="text\/javascript"><!--([\s\S]*?)\/\/-->/);
  if (!m) throw analysisError("chartScriptMissing");
  const env: PageEnv = { sp: new Map(), ln: new Map(), cn: new Map(), tc: new Map(), vars: new Map(), gap: 1 };
  // ブロックごとに [実行するか, if/else の連鎖でどれかが真になったか]
  const stack: [boolean, boolean][] = [[true, true]];
  let pending: [boolean, boolean] | null = null;
  let chainTaken = true;
  for (const s of statements(expandLoops(m[1]!))) {
    // 譜面の定義のあとは、表示のためのスクリプト（hd() から始まる）なので読まない
    if (/^hd\s*\(/.test(s)) break;
    if (s === "{") {
      const active = stack[stack.length - 1]![0];
      stack.push(pending ? [active && pending[0], pending[1]] : [active, true]);
      pending = null;
    } else if (s === "}") chainTaken = stack.pop()![1];
    else if (s === ";") continue;
    else {
      const cond = s.match(/^(else\s*)?if\s*\(([\s\S]*)\)$/);
      if (cond) {
        const c = evalCond(cond[2]!, flags);
        pending = cond[1] ? [c && !chainTaken, c || chainTaken] : [c, c];
      } else if (s === "else") pending = [!chainTaken, true];
      else if (stack[stack.length - 1]![0]) assign(s, env);
    }
  }
  return env;
}
