// src/pages/HomePage.jsx
import React from "react";

export default function HomePage({ onContinue }) {
  return (
    <div className="h-screen flex flex-col justify-center items-center bg-gradient-to-b from-blue-400 to-indigo-600 text-white">
      <h1 className="text-4xl font-bold mb-6">Welcome to LifetimeGPS</h1>
      <p className="text-lg mb-8 text-center max-w-md">
        Your personal GPS for career guidance. Sign up or log in to continue.
      </p>
      <button
        onClick={onContinue}
        className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg shadow-lg hover:bg-gray-100 transition"
      >
        Get Started
      </button>
    </div>
  );
}
