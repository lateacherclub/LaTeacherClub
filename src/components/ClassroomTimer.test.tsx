import { fireEvent, render, screen, act } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ClassroomTimerProvider, TimerControls } from "./ClassroomTimer";

afterEach(() => vi.useRealTimers());

it("pauses, resumes and resets to the chosen duration", () => {
  vi.useFakeTimers();
  render(<ClassroomTimerProvider><TimerControls /></ClassroomTimerProvider>);
  fireEvent.click(screen.getByRole("button", { name: "1 min" }));
  fireEvent.click(screen.getByRole("button", { name: "Start timer" }));
  act(() => vi.advanceTimersByTime(5000));
  expect(screen.getByRole("timer")).toHaveTextContent("00:55");
  fireEvent.click(screen.getByRole("button", { name: "Pause timer" }));
  act(() => vi.advanceTimersByTime(5000));
  expect(screen.getByRole("timer")).toHaveTextContent("00:55");
  fireEvent.click(screen.getByRole("button", { name: "Start timer" }));
  act(() => vi.advanceTimersByTime(55000));
  expect(screen.getByRole("timer")).toHaveTextContent("00:00");
  fireEvent.click(screen.getByRole("button", { name: "Reset timer" }));
  expect(screen.getByRole("timer")).toHaveTextContent("01:00");
});