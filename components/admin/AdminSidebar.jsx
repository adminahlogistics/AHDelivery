"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  FaCheckCircle,
  FaChevronDown,
  FaClipboardList,
  FaCog,
  FaHistory,
  FaMapMarkerAlt,
  FaShippingFast,
  FaThLarge,
  FaUsers,
  FaUserPlus,
} from "react-icons/fa";

const navigation = [
  { label: "Overview", href: "/admin", icon: FaThLarge },
  { label: "Orders", href: "/admin", icon: FaClipboardList, active: true },
  { label: "Riders", href: "/admin/riders", icon: FaShippingFast },
  { label: "Delivery zones", href: "/admin/zones", icon: FaMapMarkerAlt },
  { label: "Customers", href: "/admin/customers", icon: FaUsers },
  { label: "Audit logs", href: "/admin/audit-logs", icon: FaHistory },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [requestsOpen, setRequestsOpen] = useState(() =>
    pathname.startsWith("/admin/requests")
  );
  const [userManagementOpen, setUserManagementOpen] = useState(() =>
    pathname.startsWith("/admin/users")
  );

  return (
    <aside className="admin-sidebar">
      <Link className="admin-brand" href="/">
        <span className="admin-brand-mark">
          <FaShippingFast aria-hidden="true" />
        </span>
        <span>AH <strong>Backoffice</strong></span>
      </Link>

      <nav className="admin-navigation" aria-label="Backoffice navigation">
        {navigation.map(({ label, href, icon: Icon, active }) => {
          const isActive = active && pathname === href ||
            label === "Riders" && pathname.startsWith("/admin/riders") ||
            label === "Delivery zones" && pathname.startsWith("/admin/zones") ||
            label === "Customers" && pathname.startsWith("/admin/customers");
          const currentActive =
            isActive || label === "Audit logs" && pathname.startsWith("/admin/audit-logs");
          return (
            <Link
              className={`admin-nav-item${currentActive ? " admin-nav-active" : ""}`}
              href={href}
              key={label}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
        <div className={`admin-nav-group${pathname.startsWith("/admin/requests") ? " admin-nav-group-active" : ""}`}>
          <button
            aria-controls="admin-requests-navigation"
            aria-expanded={requestsOpen}
            className="admin-nav-item admin-nav-group-label"
            onClick={() => setRequestsOpen((current) => !current)}
            type="button"
          >
            <FaClipboardList aria-hidden="true" />
            <span>Requests</span>
            <FaChevronDown aria-hidden="true" className="admin-nav-group-chevron" />
          </button>
          <div
            className="admin-nav-group-items"
            hidden={!requestsOpen}
            id="admin-requests-navigation"
          >
            <Link
              aria-current={pathname === "/admin/requests/approvals" ? "page" : undefined}
              className={`admin-nav-subitem${pathname === "/admin/requests/approvals" ? " admin-nav-active" : ""}`}
              href="/admin/requests/approvals"
            >
              <FaCheckCircle aria-hidden="true" />
              <span>Approvals</span>
            </Link>
          </div>
        </div>
        <div className={`admin-nav-group${pathname.startsWith("/admin/users") ? " admin-nav-group-active" : ""}`}>
          <button
            aria-controls="admin-user-management-navigation"
            aria-expanded={userManagementOpen}
            className="admin-nav-item admin-nav-group-label"
            onClick={() => setUserManagementOpen((current) => !current)}
            type="button"
          >
            <FaUsers aria-hidden="true" />
            <span>User Management</span>
            <FaChevronDown aria-hidden="true" className="admin-nav-group-chevron" />
          </button>
          <div
            className="admin-nav-group-items"
            hidden={!userManagementOpen}
            id="admin-user-management-navigation"
          >
            <Link
              aria-current={pathname === "/admin/users" ? "page" : undefined}
              className={`admin-nav-subitem${pathname === "/admin/users" ? " admin-nav-active" : ""}`}
              href="/admin/users"
            >
              <FaUserPlus aria-hidden="true" />
              <span>Admins</span>
            </Link>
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
