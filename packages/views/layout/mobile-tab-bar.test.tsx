import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { renderWithI18n } from "../test/i18n";
import { AppMobileTabBar } from "./mobile-tab-bar";

const state = vi.hoisted(() => ({
  isMobile: true,
  guest: false,
  wsId: "ws-1" as string | undefined,
  space: "work" as string | null,
  search: "",
  badges: {} as Record<string, unknown>,
}));

vi.mock("@multica/ui/hooks/use-mobile", () => ({ useIsMobile: () => state.isMobile }));
vi.mock("@multica/core/permissions", () => ({ useIsGuest: () => state.guest }));
vi.mock("@multica/core/paths", () => ({
  useCurrentWorkspace: () => (state.wsId ? { id: state.wsId } : undefined),
  useWorkspacePaths: () => ({
    issues: () => "/acme/issues",
    myIssues: () => "/acme/my-issues",
    agents: () => "/acme/agents",
    chat: () => "/acme/chat",
    autopilots: () => "/acme/autopilots",
  }),
}));
vi.mock("../navigation", () => ({
  AppLink: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  useNavigation: () => ({ searchParams: new URLSearchParams(state.search) }),
}));
vi.mock("./app-shell-context", () => ({
  useAppShell: () => ({ space: state.space, spaceHref: (_id: string, fallback: string) => fallback }),
}));
vi.mock("./route-icon-components", () => ({
  routeIconForPath: () => () => <svg />,
}));
vi.mock("./app-rail", () => ({
  useRailBadges: () => state.badges,
  RailBadgeMark: ({ badge }: { badge?: { kind: string } }) =>
    badge ? <i data-testid="badge" data-kind={badge.kind} /> : null,
}));

beforeEach(() => {
  state.isMobile = true;
  state.guest = false;
  state.wsId = "ws-1";
  state.space = "work";
  state.search = "";
  state.badges = {};
});

describe("AppMobileTabBar", () => {
  it("links My work, Team, Chat and Auto", () => {
    const { container } = renderWithI18n(<AppMobileTabBar />);
    const hrefs = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual([
      "/acme/issues?view=my_work",
      "/acme/agents",
      "/acme/chat",
      "/acme/autopilots",
    ]);
  });

  it("marks My work current only on the My work view", () => {
    state.search = "view=my_work";
    const { container, rerender } = renderWithI18n(<AppMobileTabBar />);
    expect(container.querySelector('[data-tab="my-work"]')).toHaveAttribute("aria-current", "page");

    state.search = "view=all_issues";
    rerender(<AppMobileTabBar />);
    expect(container.querySelector('[aria-current="page"]')).toBeNull();
  });

  it("marks the tab of the current space", () => {
    state.space = "chat";
    const { container } = renderWithI18n(<AppMobileTabBar />);
    expect(container.querySelector('[aria-current="page"]')).toHaveAttribute("data-tab", "chat");
  });

  it("shows the chat and team badges", () => {
    state.badges = { chat: { kind: "count" }, team: { kind: "dot" } };
    const { getAllByTestId } = renderWithI18n(<AppMobileTabBar />);
    expect(getAllByTestId("badge").map((el) => el.getAttribute("data-kind"))).toEqual(["dot", "count"]);
  });

  it.each([
    ["above the compact breakpoint", () => (state.isMobile = false)],
    ["for a guest", () => (state.guest = true)],
    ["without a workspace", () => (state.wsId = undefined)],
  ])("renders nothing %s", (_name, setup) => {
    setup();
    const { container } = renderWithI18n(<AppMobileTabBar />);
    expect(container.querySelector("nav")).toBeNull();
  });
});
