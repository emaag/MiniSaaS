// Server component — checks auth before rendering dashboard

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import DashboardClient from "./dashboard-client";

export default async function DashboardPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return <DashboardClient user={session.user ?? { name: null, email: null }} />;
}
