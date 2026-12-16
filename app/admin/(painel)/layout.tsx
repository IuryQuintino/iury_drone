import { requireAdmin } from "@/lib/db";
import { Sidebar } from "@/components/admin/sidebar";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <div className="console">
      <Sidebar />
      <main className="admin-main">{children}</main>
    </div>
  );
}
