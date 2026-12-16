import "./admin.css";
import "./studio.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Administração | Iury Quintino",
  robots: { index: false, follow: false },
};
export default function Admin({ children }: { children: React.ReactNode }) {
  return <div className="admin">{children}</div>;
}
