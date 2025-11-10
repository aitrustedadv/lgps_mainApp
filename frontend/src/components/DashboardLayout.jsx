// src/components/DashboardLayout.jsx
import React from "react";
import Sidebar from "./Sidebar";

export default function DashboardLayout({ children, pageTitle }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* Mobile header */}
        <header className="md:hidden bg-gray-100 p-4 shadow">
          <h1 className="text-xl font-bold">{pageTitle}</h1>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
