import { prefersReducedMotion } from "@/lib/landing/motion";
import { readScene } from "@/lib/landing/navigation";

const VERTEX = "attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}";
/** 波を重ねたグラデーション。縞が出ないよう最後に細かいノイズを足す */
const FRAGMENT = `precision highp float;uniform vec2 r;uniform float t;
float h(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
float wave(vec2 v,float p){return .5+.25*(sin(v.x*1.9+v.y*.8+t*.32+p)+sin(v.y*2.1-v.x*.9-t*.27+p*1.7));}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);
  float x=wave(uv,0.),y=wave(uv.yx,2.4);
  vec3 c=mix(vec3(.030,.052,.105),vec3(.10,.27,.62),x*x*.72);
  c=mix(c,vec3(.30,.20,.60),y*y*.42);
  c+=(h(gl_FragCoord.xy)-.5)/110.;
  gl_FragColor=vec4(c,1.);
}`;

/**
 * 背景のグラデーションを流す。WebGL が使えなければ何もしない（地の色のまま見せる）
 * @returns 止める関数
 */
export const startBackdrop = (canvas: HTMLCanvasElement): (() => void) => {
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
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const time = gl.getUniformLocation(program, "t");
  const resolution = gl.getUniformLocation(program, "r");

  let frame = 0;
  let shift = 0;
  const paint = (now: number) => {
    // スクロールで場面が進むと、流れも少し進む
    shift += (readScene() - shift) * 0.08;
    gl.uniform1f(time, 6 + now / 1000 + shift * 1.2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (now: number) => {
    paint(now);
    frame = requestAnimationFrame(loop);
  };
  const observer = new ResizeObserver(() => {
    canvas.width = canvas.clientWidth / 2;
    canvas.height = canvas.clientHeight / 2;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(resolution, canvas.width, canvas.height);
    paint(performance.now());
  });
  observer.observe(canvas);
  if (!prefersReducedMotion()) frame = requestAnimationFrame(loop);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
};
