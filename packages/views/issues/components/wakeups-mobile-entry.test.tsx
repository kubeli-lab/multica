import { describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { IssueWakeup } from "@multica/core/types";
import { issueWakeupsOptions } from "@multica/core/issues";
import { renderWithI18n } from "../../test/i18n";
import { WakeupsMobileEntry } from "./wakeups-mobile-entry";

vi.mock("@multica/core/paths", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@multica/core/paths")>()),
  useCurrentWorkspace: () => ({ id: "ws-1" }),
}));

function renderEntry(wakeups: unknown[] | undefined, closed: boolean, onOpen = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  if (wakeups) {
    client.setQueryData(issueWakeupsOptions("ws-1", "issue-1").queryKey, wakeups as IssueWakeup[]);
  }
  renderWithI18n(
    <QueryClientProvider client={client}>
      <WakeupsMobileEntry issueId="issue-1" closed={closed} onOpen={onOpen} />
    </QueryClientProvider>,
  );
  return onOpen;
}

describe("WakeupsMobileEntry", () => {
  it("opens the sidebar and shows the count when the issue has wakeups", () => {
    const onOpen = renderEntry([{ id: "w1" }, { id: "w2" }], false);
    const button = screen.getByTestId("wakeups-mobile-entry");
    expect(button.textContent).toContain("2");
    fireEvent.click(button);
    expect(onOpen).toHaveBeenCalledWith(false);
  });

  it("starts the create form when the issue has no wakeups", () => {
    const onOpen = renderEntry([], false);
    fireEvent.click(screen.getByTestId("wakeups-mobile-entry"));
    expect(onOpen).toHaveBeenCalledWith(true);
  });

  it("renders nothing for a closed issue without wakeups", () => {
    renderEntry([], true);
    expect(screen.queryByTestId("wakeups-mobile-entry")).toBeNull();
  });

  it("renders nothing until the wakeups load", () => {
    renderEntry(undefined, false);
    expect(screen.queryByTestId("wakeups-mobile-entry")).toBeNull();
  });
});
