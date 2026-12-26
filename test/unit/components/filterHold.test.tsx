// @vitest-environment jsdom
import { afterEach, describe, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { FilterHold, FilterProvider, useStatsFilter } from "@/contexts/stats/FilterContext";

afterEach(cleanup);

let setLevels: ReturnType<typeof useStatsFilter>["setLevels"];
const Control = () => {
  // eslint-disable-next-line react-hooks/globals
  setLevels = useStatsFilter().setLevels;
  return null;
};
const Card = () => <p>{useStatsFilter().levels.join("+")}</p>;
const view = (hold: boolean) => (
  <FilterProvider>
    <Control />
    <FilterHold hold={hold}>
      <Card />
    </FilterHold>
  </FilterProvider>
);

describe("FilterHold", () => {
  it("止めている間は前の絞り込みを見せ、離したら最新にする", () => {
    const { rerender } = render(view(false));
    act(() => setLevels(["11"]));
    screen.getByText("11");
    rerender(view(true));
    act(() => setLevels(["11", "12"]));
    screen.getByText("11");
    rerender(view(false));
    screen.getByText("11+12");
  });
});
