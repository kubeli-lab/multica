"use client";

import { Users, type IconComponent } from "@multica/ui/icons";
import { useIsMobile } from "@multica/ui/hooks/use-mobile";
import { cn } from "@multica/ui/lib/utils";
import { useIsGuest } from "@multica/core/permissions";
import { useCurrentWorkspace, useWorkspacePaths } from "@multica/core/paths";
import { useT } from "../i18n";
import { AppLink, useNavigation } from "../navigation";
import { RailBadgeMark, useRailBadges } from "./app-rail";
import { useAppShell } from "./app-shell-context";
import { routeIconForPath } from "./route-icon-components";

/** The built-in "My work" view, opened by `?view=` on the issues page. */
const MY_WORK_VIEW = "my_work";

/**
 * Quick navigation for phones: My work, Team, Chat and Autopilots in one
 * thumb-reach bar under the page. Below `md` the rail lives inside the nav
 * sheet, two taps away; this bar keeps the four most used destinations one
 * tap away. From `md` up the rail is always on screen, so the bar is absent.
 */
export function AppMobileTabBar() {
  const { t } = useT("layout");
  const isMobile = useIsMobile();
  const wsId = useCurrentWorkspace()?.id;
  const p = useWorkspacePaths();
  const shell = useAppShell();
  const { searchParams } = useNavigation();
  // A guest (MUL-9420) only has the Work space.
  const guest = useIsGuest(wsId);
  const badges = useRailBadges(guest);

  if (!wsId || !isMobile || guest) return null;

  const space = shell?.space ?? null;
  const tabs: {
    id: string;
    href: string;
    icon: IconComponent;
    label: string;
    active: boolean;
    badge?: (typeof badges)[keyof typeof badges];
  }[] = [
    {
      id: "my-work",
      href: `${p.issues()}?view=${MY_WORK_VIEW}`,
      icon: routeIconForPath(p.myIssues()),
      label: t(($) => $.rail.my_work),
      active: space === "work" && searchParams.get("view") === MY_WORK_VIEW,
    },
    {
      id: "team",
      href: shell?.spaceHref("team", p.agents()) ?? p.agents(),
      icon: Users,
      label: t(($) => $.rail.team),
      active: space === "team",
      badge: badges.team,
    },
    {
      id: "chat",
      href: shell?.spaceHref("chat", p.chat()) ?? p.chat(),
      icon: routeIconForPath(p.chat()),
      label: t(($) => $.rail.chat),
      active: space === "chat",
      badge: badges.chat,
    },
    {
      id: "autopilots",
      href: shell?.spaceHref("autopilots", p.autopilots()) ?? p.autopilots(),
      icon: routeIconForPath(p.autopilots()),
      label: t(($) => $.rail.autopilots),
      active: space === "autopilots",
    },
  ];

  return (
    <nav
      aria-label={t(($) => $.mobile_tab_bar.label)}
      data-slot="app-mobile-tab-bar"
      data-mc="mobile-tab-bar"
      className="grid shrink-0 grid-cols-4 border-t border-page-border bg-page-canvas"
    >
      {tabs.map(({ id, href, icon: Icon, label, active, badge }) => (
        <AppLink
          key={id}
          href={href}
          data-tab={id}
          draggable={false}
          aria-current={active ? "page" : undefined}
          className={cn(
            "group flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-micro leading-[14px] text-rail-item outline-none transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
            "aria-[current=page]:font-medium aria-[current=page]:text-foreground",
          )}
        >
          <span className="relative flex h-7 w-12 items-center justify-center">
            <Icon className="size-5" />
            <RailBadgeMark badge={badge} />
          </span>
          <span className="max-w-full truncate">{label}</span>
        </AppLink>
      ))}
    </nav>
  );
}
