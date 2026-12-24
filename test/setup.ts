import "@testing-library/jest-dom";

// Node 26 は値が undefined の localStorage を自前で持ち、jsdom のものが使われないので差し替える
const { jsdom } = globalThis as { jsdom?: { window: Window } };
if (jsdom) {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: jsdom.window.localStorage,
  });
}
