// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import CheckboxChoices from "@/components/ui/complex/filter/checkbox-choices";
import RadioChoices from "@/components/ui/complex/filter/radio-choices";

afterEach(cleanup);

const options = [
  { value: "11", label: "☆11" },
  { value: "12", label: "☆12" },
];

it("associates labels with their own checkboxes when filters share the same options", () => {
  const onToggleMine = vi.fn();
  const onToggleRival = vi.fn();
  render(
    <>
      <CheckboxChoices label="Mine" options={options} selected={[]} onToggle={onToggleMine} />
      <CheckboxChoices label="Rival" options={options} selected={["11"]} onToggle={onToggleRival} />
    </>,
  );

  const rival = within(screen.getByRole("group", { name: "Rival" }));
  expect(rival.getByRole("checkbox", { name: "☆11" })).toBeChecked();
  fireEvent.click(rival.getByText("☆11"));
  expect(onToggleRival).toHaveBeenCalledWith("11");
  expect(onToggleMine).not.toHaveBeenCalled();
});

it("selects a radio option through its visible label", () => {
  const onValueChange = vi.fn();
  render(<RadioChoices label="Level" options={options} value="12" onValueChange={onValueChange} />);
  expect(screen.getByRole("radio", { name: "☆12" })).toBeChecked();
  fireEvent.click(screen.getByText("☆11"));
  expect(onValueChange).toHaveBeenCalledWith("11");
});
