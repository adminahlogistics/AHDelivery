
import AdminSidebar from "@/components/admin/AdminSidebar";
import "./admin.css";

export default function AdminLayout({ children }) {
  return (
    <div className="admin-shell">
      <AdminSidebar />
      <div className="admin-main">
        {children}
      </div>
    </div>
  );
}