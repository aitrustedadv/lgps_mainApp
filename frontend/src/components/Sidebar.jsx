import React, { useState } from "react";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  const links = [
    { name: "Main", path: "/main" },
    { name: "Settings", path: "/settings" },
  ];

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between bg-gray-800 text-white p-4">
        <span className="font-bold text-lg">LifetimeGPS</span>
        <button onClick={() => setOpen(!open)} className="text-white">
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`bg-gray-800 text-white w-64 min-h-screen p-4 fixed md:relative md:block z-50 transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <h2 className="text-xl font-bold mb-6 hidden md:block">LifetimeGPS</h2>
        <nav className="flex flex-col gap-4">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `px-3 py-2 rounded ${isActive ? "bg-gray-700" : "hover:bg-gray-700"}`
              }
              onClick={() => setOpen(false)} // close menu on mobile
            >
              {link.name}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
