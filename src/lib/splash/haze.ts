/** 読み込み画面の背景：テーマの色を沈ませたもやが、ゆっくり流れる */
const VERTEX = "attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}";
const FRAGMENT = `precision highp float;
uniform vec2 r; uniform float t, k; uniform vec3 base, a, b;
float h(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 v){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*n(v);v=v*2.03+17.3;w*=.5;}return s;}
float wave(vec2 v,float p){return .5+.25*(sin(v.x*1.9+v.y*.8+t*.32+p)+sin(v.y*2.1-v.x*.9-t*.27+p*1.7));}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);
  vec2 q=vec2(fbm(uv*.9+t*.09),fbm(uv*.9-t*.08+5.2));
  vec2 s=vec2(fbm(uv+1.6*q+t*.1),fbm(uv+1.6*q+vec2(8.3,2.8)-t*.09));
  float f=fbm(uv*.8+1.5*s);
  float x=mix(wave(uv,0.),smoothstep(.22,.75,f),k),y=mix(wave(uv.yx,2.4),smoothstep(.4,.75,s.x),k);
  vec3 c=mix(base,a,x*.6);
  c=mix(c,b,y*.38);
  c+=(h(gl_FragCoord.xy)-.5)/120.;
  gl_FragColor=vec4(c,1.);
}`;

/** もやの細かさをそのまま見せる画面の短辺（px） */
const PHONE_WIDTH = 430;
/** これより短辺が長い画面は、グラデーションだけにする（px） */
const PLAIN_WIDTH = 600;

/** HSL（色相は度、他は 0〜1）を 0〜1 の RGB にする */
const hslToRgb = (h: number, s: number, l: number) => {
  const a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  });
};

/**
 * canvas にもやを描き続ける。WebGL が使えなければ何も描かない。
 * @returns 描くのをやめる関数
 */
export function startHaze(canvas: HTMLCanvasElement): () => void {
  const gl = canvas.getContext("webgl");
  const program = gl?.createProgram();
  if (!gl || !program) return () => {};

  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return () => {};
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const css = getComputedStyle(document.documentElement);
  const hue = parseFloat(css.getPropertyValue("--bpim-primary")) || 217;
  const [bgHue = 222, bgSat = 47, bgLight = 4] = (
    css.getPropertyValue("--bpim-bg").match(/[\d.]+/g) ?? []
  ).map(Number);
  const light = bgLight > 50;
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform3fv(uniform("base"), hslToRgb(bgHue, bgSat / 100, bgLight / 100));
  gl.uniform3fv(uniform("a"), hslToRgb(hue, 0.6, light ? 0.68 : 0.42));
  gl.uniform3fv(uniform("b"), hslToRgb(hue + 55, 0.45, light ? 0.72 : 0.45));

  // もやはぼけた絵なので、半分の解像度で足りる
  canvas.width = window.innerWidth / 2;
  canvas.height = window.innerHeight / 2;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(uniform("r"), canvas.width, canvas.height);

  // 模様は短辺に合わせて広がり、広い画面では筋やノイズの格子が境目に見える。そこでは波だけのなめらかなグラデーションにする
  const short = Math.min(window.innerWidth, window.innerHeight);
  const detail = (PLAIN_WIDTH - short) / (PLAIN_WIDTH - PHONE_WIDTH);
  gl.uniform1f(uniform("k"), Math.min(1, Math.max(0, detail)));

  const time = uniform("t");
  const start = performance.now();
  let id = 0;
  const frame = (now: number) => {
    // 流れはじめの模様は単調なので、少し進んだところから始める
    gl.uniform1f(time, 6 + Math.max(0, now - start) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    id = requestAnimationFrame(frame);
  };
  id = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(id);
}
