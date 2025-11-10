import React from "react";
import { Helmet } from "react-helmet-async";

export default function SettingsPage() {
  return (
    <>
      <Helmet>
        <title>Settings - LifetimeGPS</title>
      </Helmet>
      <div className="flex-1 p-6">
        <h1 className="text-2xl md:text-4xl font-bold text-blue-600">Settings</h1>
        <p className="mt-4 text-gray-700 text-base md:text-lg">Here you can manage app settings.</p>
      </div>
    </>
  );
}
