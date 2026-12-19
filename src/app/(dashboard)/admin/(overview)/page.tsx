import { Inbox, Send } from "lucide-react";

import StatCard from "@/components/ui/stat-card";
import { formatNumber } from "@/lib/utils";
import { getAdminDashboard } from "@/server/admin-dashboard/queries";

import DashboardHeader from "./ui/dashboard-header";
import { LeadIntakeCard } from "./ui/lead-intake-card";
import { RecentLeads } from "./ui/recent-leads";
import { TeamActivity } from "./ui/team-activity";

const compareWeeks = (thisWeek: number, lastWeek: number) => {
  const difference = thisWeek - lastWeek;

  if (difference === 0) {
    return { direction: "neutral" as const, value: "Same as the week before" };
  }

  return difference > 0
    ? {
        direction: "up" as const,
        value: `${formatNumber(difference)} more than the week before`
      }
    : {
        direction: "down" as const,
        value: `${formatNumber(-difference)} fewer than the week before`
      };
};

const AdminDashboardPage = async () => {
  const dashboard = await getAdminDashboard();

  const statCards = [
    {
      title: "Waiting leads",
      value: formatNumber(dashboard.waitingLeads),
      subtitle: "Not emailed by anyone yet",
      icon: <Inbox />,
      trend: {
        direction: "neutral" as const,
        value: `Out of ${formatNumber(dashboard.totalLeads)} leads in total`
      }
    },
    {
      title: "Emails this week",
      value: formatNumber(dashboard.emailsThisWeek),
      subtitle: `${formatNumber(dashboard.totalEmails)} sent in total`,
      icon: <Send />,
      trend: compareWeeks(dashboard.emailsThisWeek, dashboard.emailsLastWeek)
    }
  ];

  return (
    // Column counts follow the width of the content area (a container query),
    // so they account for the sidebar
    <div className="@container space-y-6 md:space-y-8">
      <DashboardHeader />

      <section
        aria-label="Key metrics"
        className="grid gap-4 md:gap-6 @xl:grid-cols-2 @4xl:grid-cols-4"
      >
        <LeadIntakeCard
          count={dashboard.leadsThisWeek}
          comparison={
            compareWeeks(dashboard.leadsThisWeek, dashboard.leadsLastWeek).value
          }
          days={dashboard.leadsPerDay}
          className="motion-safe:animate-fade-in-up @xl:col-span-2"
        />
        {statCards.map((card, index) => (
          <StatCard
            key={card.title}
            {...card}
            className="motion-safe:animate-fade-in-up"
            style={{ animationDelay: `${(index + 1) * 70}ms` }}
          />
        ))}
      </section>

      <div className="grid gap-4 md:gap-6 @4xl:grid-cols-5">
        <TeamActivity
          senders={dashboard.senders}
          className="@4xl:col-span-2"
        />
        <RecentLeads
          leads={dashboard.recentLeads}
          className="@4xl:col-span-3"
        />
      </div>
    </div>
  );
};

export default AdminDashboardPage;
