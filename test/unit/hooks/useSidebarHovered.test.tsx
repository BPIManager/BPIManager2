// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useSidebarHovered } from "@/hooks/common/useSidebarState";

const Layout = () => {
  const [hovered, ref] = useSidebarHovered();
  return (
    <>
      <div ref={ref}>
        <button>項目</button>
      </div>
      <main>本文</main>
      <output>{hovered ? "開" : "閉"}</output>
    </>
  );
};
const state = () => screen.getByRole("status").textContent;
const open = () => {
  fireEvent.mouseOver(screen.getByText("項目"));
  expect(state()).toBe("開");
};

afterEach(() => {
  fireEvent.blur(window);
  cleanup();
});

describe("useSidebarHovered", () => {
  it("作り直されても開いたままで、mouseleave が無くても本文に触れれば閉じる", () => {
    const first = render(<Layout />);
    open();
    first.unmount();
    render(<Layout />);
    expect(state()).toBe("開");
    fireEvent.mouseOver(screen.getByText("本文"));
    expect(state()).toBe("閉");
  });
  it("マウスがページの外へ出たら閉じる", () => {
    render(<Layout />);
    open();
    fireEvent.mouseLeave(document.documentElement);
    expect(state()).toBe("閉");
  });
  it("別のウィンドウへ移ったら閉じる", () => {
    render(<Layout />);
    open();
    fireEvent.blur(window);
    expect(state()).toBe("閉");
  });
});
