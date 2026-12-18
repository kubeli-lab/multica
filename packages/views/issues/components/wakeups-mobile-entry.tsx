"use client";

import { useQuery } from "@tanstack/react-query";
import { Bell } from "@multica/ui/icons";
import { issueWakeupsOptions } from "@multica/core/issues";
import { useCurrentWorkspace } from "@multica/core/paths";
import { useT } from "../../i18n";

/**
 * Phone-only door to the Wakeups section. Below `md` the sidebar lives in a
 * sheet behind the header toggle, so a wakeup would otherwise be invisible
 * from the page itself. Empty and closed issues render nothing: an empty
 * section is created from here, a closed issue has nothing to schedule.
 */
export function WakeupsMobileEntry({
  issueId,
  closed,
  onOpen,
}: {
  issueId: string;
  closed: boolean;
  /** `empty` is true when the tap should start the create form. */
  onOpen: (empty: boolean) => void;
}) {
  const { t } = useT("issues");
  const workspaceId = useCurrentWorkspace()?.id ?? "";
  const { data, isSuccess } = useQuery({
    ...issueWakeupsOptions(workspaceId, issueId),
    enabled: !!workspaceId,
  });
  if (!isSuccess) return null;
  const count = data.length;
  if (count === 0 && closed) return null;

  return (
    <button
      type="button"
      data-testid="wakeups-mobile-entry"
      className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-label text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      onClick={() => onOpen(count === 0)}
    >
      <Bell className="size-3.5" aria-hidden="true" />
      <span>{t(($) => $.wakeups.title)}</span>
      {count > 0 && <span className="tabular-nums">{count}</span>}
    </button>
  );
}
