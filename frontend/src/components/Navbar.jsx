import React from "react";

export default function Navbar({ setPage }) {
  return (
    <nav className="bg-blue-600 text-white p-4 flex justify-between">
      <h1 className="text-lg font-bold">MyApp</h1>
      <div className="space-x-4">
        <button onClick={() => setPage("main")} className="hover:underline">Main</button>
        <button onClick={() => setPage("settings")} className="hover:underline">Settings</button>
      </div>
    </nav>
  );
}
