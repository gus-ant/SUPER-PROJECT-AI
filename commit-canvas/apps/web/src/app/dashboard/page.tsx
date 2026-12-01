import { redirect } from "next/navigation";
import { getServerSessionUser } from "@/lib/auth";
import { getServerLocale } from "@/lib/localeServer";
import { StudioDashboard } from "@/components/StudioDashboard";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const user = getServerSessionUser();
  if (!user) {
    redirect("/login");
  }

  const locale = getServerLocale();
  return <StudioDashboard user={user} initialLocale={locale} />;
}
