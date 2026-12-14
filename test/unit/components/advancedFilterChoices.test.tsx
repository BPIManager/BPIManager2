// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import PlayStateSection from "@/components/partials/common/Songs/AdvancedFilter/PlayStateSection";
import DateSection from "@/components/partials/common/Songs/AdvancedFilter/DateSection";

vi.mock("@/hooks/common/useTranslation", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
afterEach(cleanup);

it("updates the play state and toggles a date preset off", () => {
  const onChange = vi.fn();
  render(<><PlayStateSection isMyPlayed={null} onChange={onChange} /><DateSection since="today" until={undefined} onChange={onChange} /></>);
  const played = screen.getByRole("radio", { name: "filter.playState.played" });
  fireEvent.click(played);
  expect(onChange).toHaveBeenCalledWith({ isMyPlayed: true });
  const today = screen.getByRole("button", { name: "filter.period.today" });
  expect(today.getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(today);
  expect(onChange).toHaveBeenCalledWith({ since: undefined, until: undefined });
  expect(played.className).toContain("rounded-md");
  expect(today.className).toContain("rounded-md");
});
