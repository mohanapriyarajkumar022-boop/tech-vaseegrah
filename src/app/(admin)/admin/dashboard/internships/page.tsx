

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminDashboardClientWrapper from "@/components/admin/AdminDashboardClientWrapper";

export default async function AdminInternshipsPage() {
  const isLoggedIn = (await cookies()).get("admin-auth")?.value;

  if (isLoggedIn !== "true") {
    redirect("/admin");
  }

  return <AdminDashboardClientWrapper />;
}

