"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaChartBar,
  FaClipboardList,
  FaCheckCircle,
  FaCog,
  FaCreditCard,
  FaFileAlt,
  FaShippingFast,
  FaThLarge,
  FaUsers,
  FaUserPlus,
} from "react-icons/fa";

const navigation = [
  { label: "Overview", href: "/admin", icon: FaThLarge },
  { label: "Orders", href: "/admin", icon: FaClipboardList, active: true },
  { label: "Riders", href: "/admin/riders", icon: FaShippingFast },
  { label: "Customers", href: "/admin/customers", icon: FaUsers },
  { label: "Documents", icon: FaFileAlt, unavailable: true },
  { label: "Finance", icon: FaCreditCard, unavailable: true },
  { label: "Analytics", icon: FaChartBar, unavailable: true },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="admin-sidebar">
      <Link className="admin-brand" href="/">
        <span className="admin-brand-mark">
          <FaShippingFast aria-hidden="true" />
        </span>
        <span>AH <strong>Backoffice</strong></span>
      </Link>

      <nav className="admin-navigation" aria-label="Backoffice navigation">
        {navigation.map(({ label, href, icon: Icon, active, unavailable }) => {
          const isActive = active && pathname === href ||
            label === "Riders" && pathname.startsWith("/admin/riders") ||
            label === "Customers" && pathname.startsWith("/admin/customers");
          const item = (
            <>
              <Icon aria-hidden="true" />
              <span>{label}</span>
              {unavailable && <small>Soon</small>}
            </>
          );

          return unavailable ? (
            <div className="admin-nav-item admin-nav-unavailable" key={label} aria-disabled="true">
              {item}
            </div>
          ) : (
            <Link
              className={`admin-nav-item${isActive ? " admin-nav-active" : ""}`}
              href={href}
              key={label}
            >
              {item}
            </Link>
          );
        })}
        <div className={`admin-nav-group${pathname.startsWith("/admin/requests") ? " admin-nav-group-active" : ""}`}>
          <div className="admin-nav-item admin-nav-group-label">
            <FaClipboardList aria-hidden="true" />
            <span>Requests</span>
          </div>
          <Link
            aria-current={pathname === "/admin/requests/approvals" ? "page" : undefined}
            className={`admin-nav-subitem${pathname === "/admin/requests/approvals" ? " admin-nav-active" : ""}`}
            href="/admin/requests/approvals"
          >
            <FaCheckCircle aria-hidden="true" />
            <span>Approvals</span>
          </Link>
        </div>
        <div className={`admin-nav-group${pathname.startsWith("/admin/users") ? " admin-nav-group-active" : ""}`}>
          <div className="admin-nav-item admin-nav-group-label">
            <FaUsers aria-hidden="true" />
            <span>User Management</span>
          </div>
          <Link
            aria-current={pathname === "/admin/users" ? "page" : undefined}
            className={`admin-nav-subitem${pathname === "/admin/users" ? " admin-nav-active" : ""}`}
            href="/admin/users"
          >
            <FaUserPlus aria-hidden="true" />
            <span>Admins</span>
          </Link>
          <div className="admin-nav-subitem admin-nav-subitem-disabled" aria-disabled="true">
            <FaCog aria-hidden="true" />
            <span>Roles &amp; permissions</span>
            <small>Soon</small>
          </div>
        </div>
      </nav>

      <div className="admin-sidebar-bottom">
        <div className="admin-sidebar-divider" />
        <div className="admin-sidebar-utility">
          <FaCog aria-hidden="true" />
          <span>Account settings</span>
        </div>
      </div>
    </aside>
  );
}
