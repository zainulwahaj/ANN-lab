// second, nested layout: its own sub-navigation inside the admin sidebar layout
import ReportsNav from '@/features/admin/ReportsNav';
export default function ReportsLayout({ children }: { children: React.ReactNode }) {
  return <div className="space-y-4"><h1 className="text-2xl font-semibold">Reports</h1><ReportsNav />{children}</div>;
}
