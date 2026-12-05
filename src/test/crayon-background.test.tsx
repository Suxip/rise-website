import { act, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import CrayonBackground from "@/components/CrayonBackground";

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it("waits for homepage content and does not reposition after late height changes", async () => {
  let width = 1200;
  let height = 2200;
  let resized = () => {};
  const frames: FrameRequestCallback[] = [];
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: () => void) { resized = callback; }
    observe() {} disconnect() {}
  });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { frames.push(callback); return frames.length; });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({
    width, height, top: 0, left: 0, right: width, bottom: height, x: 0, y: 0, toJSON() {},
  }));
  const page = (ready: boolean) => <MemoryRouter><main><CrayonBackground /><section data-crayon-ready={ready} /></main></MemoryRouter>;
  const view = render(page(false));
  expect(view.container.querySelectorAll('.crayon-doodle')).toHaveLength(0);
  view.rerender(page(true));
  expect(view.container.querySelectorAll('.crayon-doodle')).toHaveLength(0);
  const settle = async () => {
    await act(async () => { await Promise.resolve(); });
    act(() => { frames.splice(0).forEach(callback => callback(0)); });
    act(() => { frames.splice(0).forEach(callback => callback(0)); });
  };
  await settle();
  const positions = () => Array.from(view.container.querySelectorAll<HTMLElement>('.crayon-doodle')).map(element => element.style.cssText);
  const initial = positions();
  expect(initial.length).toBeGreaterThan(0);
  height = 3200;
  act(() => resized());
  await settle();
  expect(positions()).toEqual(initial);
  width = 900;
  act(() => resized());
  await settle();
  expect(positions()).not.toEqual(initial);
  view.unmount();
});
