
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminSessionGuard from "@/components/admin/AdminSessionGuard";
import "./admin.css";

export default function AdminLayout({ children }) {
  return (
    <AdminSessionGuard>
      <div className="admin-shell">
        <AdminSidebar />
        <div className="admin-main">
          {children}
        </div>
      </div>
    </AdminSessionGuard>
  );
}