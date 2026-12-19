"use client";

import Image from "next/image";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  FileText,
  Inbox,
  LayoutDashboard,
  Mail,
  Users
} from "lucide-react";

import ThemeSwitch from "@/components/theme/theme-switch";
import { Spinner } from "@/components/ui/spinner";
import { cn, formatNumber } from "@/lib/utils";
import { useAuthStore, type UserRole } from "@/stores/auth-store";

import AccountCard from "./account-card";
import { useNewLeadsCount } from "./use-new-leads-count";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
  // With the number of leads waiting for a first email
  showsNewLeads?: boolean;
};

type NavGroup = { label: string; items: NavItem[] };

const NAVIGATION: Record<Exclude<UserRole, null>, NavGroup[]> = {
  admin: [
    {
      label: "Overview",
      items: [
        {
          href: "/admin",
          label: "Dashboard",
          icon: LayoutDashboard,
          description: "Overview & metrics"
        },
        {
          href: "/admin/leads",
          label: "Leads",
          icon: Inbox,
          description: "All captured leads",
          showsNewLeads: true
        },
        {
          href: "/admin/email-activity",
          label: "Email Activity",
          icon: BarChart3,
          description: "Every email your team sent"
        }
      ]
    },
    {
      label: "Setup",
      items: [
        {
          href: "/admin/email-template",
          label: "Email Templates",
          icon: FileText,
          description: "Create & manage templates"
        },
        {
          href: "/admin/workspace-emails",
          label: "Workspace Emails",
          icon: Mail,
          description: "Connected Gmail accounts"
        },
        {
          href: "/admin/team",
          label: "Team",
          icon: Users,
          description: "Members & assignments"
        }
      ]
    }
  ],
  team: [
    {
      label: "Workspace",
      items: [
        {
          href: "/team",
          label: "Dashboard",
          icon: LayoutDashboard,
          description: "Your performance"
        },
        {
          href: "/team/leads",
          label: "My Leads",
          icon: Inbox,
          description: "New leads and the ones you emailed",
          showsNewLeads: true
        },
        {
          href: "/team/email",
          label: "Email Center",
          icon: Mail,
          description: "Send & review emails"
        }
      ]
    }
  ]
};

// Shows a spinner on the clicked item while its page loads (only if that takes
// longer than a moment, so fast navigations don't flicker)
const NavItemPendingIndicator = () => {
  const { pending } = useLinkStatus();

  return (
    <Spinner
      aria-hidden="true"
      className={cn(
        "ml-auto size-3.5 opacity-0 transition-opacity",
        pending && "opacity-100 delay-150"
      )}
    />
  );
};

const isItemActive = (item: NavItem, pathname: string) => {
  // "/team" and "/admin" are dashboards, not parents of the other pages
  const hasNestedPages = item.href.split("/").filter(Boolean).length > 1;

  return (
    pathname === item.href ||
    (hasNestedPages && pathname.startsWith(`${item.href}/`))
  );
};

export const SidebarBrand = () => (
  <div className="flex min-w-0 items-center gap-3">
    <Image
      src="/euLogo.jpeg"
      alt=""
      width={36}
      height={36}
      className="size-9 rounded-[10px] shadow-sm ring-1 ring-black/10 dark:ring-white/15"
      priority
    />
    <div className="min-w-0 leading-tight">
      <p className="truncate text-sm font-semibold tracking-tight">EU CRM</p>
      <p className="truncate text-xs text-muted-foreground">
        Lead engagement workspace
      </p>
    </div>
  </div>
);

// Heights in rem, to know where the highlight goes
const LABEL_HEIGHT = 2;
const ITEM_HEIGHT = 2.5;
const GROUP_GAP = 1.25;

const getHighlightTop = (groups: NavGroup[], pathname: string) => {
  let top = 0;

  for (const { items } of groups) {
    const index = items.findIndex((item) => isItemActive(item, pathname));
    if (index >= 0) return top + LABEL_HEIGHT + index * ITEM_HEIGHT;
    top += LABEL_HEIGHT + items.length * ITEM_HEIGHT + GROUP_GAP;
  }

  return null;
};

const SidebarNav = ({
  groups,
  onNavigate
}: {
  groups: NavGroup[];
  onNavigate?: () => void;
}) => {
  const pathname = usePathname();
  const highlightTop = getHighlightTop(groups, pathname);
  const newLeads = useNewLeadsCount(
    groups.some((group) => group.items.some((item) => item.showsNewLeads)),
    pathname
  );

  return (
    <div className="relative space-y-5">
      {/* Slides to the current page */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 top-0 h-10 rounded-lg border bg-card shadow-xs transition-[translate,opacity] duration-500 ease-out-expo motion-reduce:transition-none",
          "before:absolute before:inset-y-2.5 before:left-0 before:w-[3px] before:rounded-r-full before:bg-brand",
          highlightTop === null && "opacity-0"
        )}
        style={{ translate: `0 ${highlightTop ?? 0}rem` }}
      />
      {groups.map(({ label, items }) => (
        <section key={label} aria-label={label}>
          <p
            aria-hidden="true"
            className="h-8 px-3.5 pt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
          >
            {label}
          </p>
          <ul>
            {items.map((item) => {
              const isActive = isItemActive(item, pathname);
              const Icon = item.icon;

              return (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    title={item.description}
                    aria-current={isActive ? "page" : undefined}
                    onClick={onNavigate}
                    className={cn(
                      "group flex h-10 items-center gap-3 rounded-lg px-3.5 text-sm font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0 transition-[color,translate] duration-300 ease-out-expo",
                        isActive
                          ? "text-brand-ink"
                          : "group-hover:translate-x-0.5"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                    <NavItemPendingIndicator />
                    {item.showsNewLeads && newLeads ? (
                      <span
                        title={`${formatNumber(newLeads)} waiting for a first email`}
                        className="rounded-full bg-brand px-2 text-[11px] font-semibold leading-5 text-brand-foreground motion-safe:animate-fade-in"
                      >
                        {newLeads > 999 ? "999+" : newLeads}
                        <span className="sr-only"> new</span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
};

// Fills its container: the fixed column on desktop, the menu on small screens
const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => {
  const role = useAuthStore((state) => state.role);
  const groups = role ? NAVIGATION[role] : [];

  return (
    <div className="relative isolate flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 bg-[radial-gradient(90%_100%_at_0%_0%,color-mix(in_oklab,var(--brand)_16%,transparent),transparent)]"
      />

      <div className="flex shrink-0 items-center px-5 pb-6 pt-5">
        <SidebarBrand />
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3">
        {groups.length > 0 ? (
          <SidebarNav groups={groups} onNavigate={onNavigate} />
        ) : null}
      </nav>

      <div className="shrink-0 space-y-2 border-t p-3">
        <ThemeSwitch />
        <AccountCard />
        <p className="px-2 text-[11px] text-muted-foreground">
          &copy; {new Date().getFullYear()} EU Careers Serwis
        </p>
      </div>
    </div>
  );
};

export default Sidebar;
