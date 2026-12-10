import { beforeEach, describe, expect, it, vi } from "vitest";

const appMock = vi.hoisted(() => ({ isPackaged: false }));

vi.mock("electron", () => ({ app: appMock }));
vi.mock("electron-updater", () => ({ autoUpdater: { on: vi.fn() } }));
vi.mock("../../services/appLifecycle", () => ({ markQuitting: vi.fn() }));
vi.mock("../../services/logger", () => ({
  withScope: () => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
}));

describe("autoUpdater disabled message", () => {
  beforeEach(() => {
    vi.resetModules();
    delete process.env.WF_FAKE_UPDATE;
  });

  it.each([
    [false, /development mode/],
    [true, /managed outside the app/],
  ])("isPackaged=%s", async (isPackaged, expected) => {
    appMock.isPackaged = isPackaged;
    // Nonexistent resources dir: no app-update.yml, so the updater stays disabled.
    Object.defineProperty(process, "resourcesPath", { value: "/nonexistent", configurable: true });
    const mod = await import("../../services/autoUpdater");
    mod.initialize(null as never);
    expect(mod.getUpdateState().message).toMatch(expected);
  });
});
