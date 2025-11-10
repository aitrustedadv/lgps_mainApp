// src/pages/MainPage.jsx
import React, { useState, useEffect } from "react";
import { updateProfile, getRecommendation } from "../api/api";

export default function MainPage({ onLogout, onTakeQuiz }) {
  const [profile, setProfile] = useState({
    email: "",
    full_name: "",
    dob: "",
    university: "",
    degree: "",
    gender: "",
  });

  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const storedProfile = localStorage.getItem("profile");
    if (storedProfile) setProfile(JSON.parse(storedProfile));
  }, []);

  const handleChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setMessage("Saving profile...");
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setMessage("Missing authentication token. Please log in again.");
        return;
      }

      const res = await updateProfile({ ...profile, token });
      if (res.profile) {
        setProfile(res.profile);
        localStorage.setItem("profile", JSON.stringify(res.profile));
        setMessage("✅ Profile updated successfully");
      } else {
        setMessage(res.message || "Profile updated successfully");
      }

      setEditing(false);
    } catch (err) {
      console.error("Update error:", err);
      setMessage(`❌ Failed to update profile: ${err.message}`);
    }
  };

  // --- Calculate profile completion ---
  const requiredFields = ["full_name", "dob", "gender", "university", "degree"];
  const filledCount = requiredFields.filter((f) => profile[f]?.trim()).length;
  const completionPercent = Math.round((filledCount / requiredFields.length) * 100);
  const isProfileComplete = completionPercent === 100;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-green-100 p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 max-w-lg w-full text-center">
        <h1 className="text-3xl font-bold text-green-700 mb-4">
          Welcome to Lifetime GPS 🎓
        </h1>

        <p className="text-gray-600 mb-4">
          {editing ? "Edit your profile below:" : "Your profile information:"}
        </p>

        {/* --- Progress Bar --- */}
        <div className="w-full bg-gray-200 rounded-full h-4 mb-4 overflow-hidden">
          <div
            className={`h-4 rounded-full transition-all duration-500 ${
              completionPercent < 50
                ? "bg-red-400"
                : completionPercent < 100
                ? "bg-yellow-400"
                : "bg-green-500"
            }`}
            style={{ width: `${completionPercent}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-700 mb-6">
          Profile {completionPercent}% complete
        </p>

        <div className="flex flex-col gap-3 text-left">
          <label className="text-sm font-semibold text-gray-700">Email</label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            type="email"
            value={profile.email}
            disabled
          />

          <label className="text-sm font-semibold text-gray-700">Full Name</label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            type="text"
            value={profile.full_name}
            disabled={!editing}
            onChange={(e) => handleChange("full_name", e.target.value)}
          />

          <label className="text-sm font-semibold text-gray-700">Date of Birth</label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            type="date"
            value={profile.dob}
            disabled={!editing}
            onChange={(e) => handleChange("dob", e.target.value)}
          />

          <label className="text-sm font-semibold text-gray-700 mt-2">Gender</label>
          <div className="flex gap-4 mt-1">
            {["female", "male", "other"].map((g) => (
              <label key={g} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="gender"
                  value={g}
                  disabled={!editing}
                  checked={profile.gender === g}
                  onChange={(e) => handleChange("gender", e.target.value)}
                  className="form-radio h-4 w-4 text-blue-600"
                />
                <span className="capitalize">{g}</span>
              </label>
            ))}
          </div>

          <label className="text-sm font-semibold text-gray-700">University</label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            type="text"
            value={profile.university}
            disabled={!editing}
            onChange={(e) => handleChange("university", e.target.value)}
          />

          <label className="text-sm font-semibold text-gray-700">Degree / Field</label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            type="text"
            value={profile.degree}
            disabled={!editing}
            onChange={(e) => handleChange("degree", e.target.value)}
          />
        </div>

        {message && (
          <p className="text-center mt-3 text-sm text-green-600">{message}</p>
        )}

        <div className="flex flex-col gap-3 mt-6">
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition w-full"
            >
              Edit Profile
            </button>
          ) : (
            <button
              onClick={handleSave}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded-lg transition w-full"
            >
              Save Profile
            </button>
          )}

          <button
            onClick={isProfileComplete ? onTakeQuiz : null}
            disabled={!isProfileComplete}
            className={`font-semibold px-6 py-2 rounded-lg transition w-full ${
              isProfileComplete
                ? "bg-yellow-500 hover:bg-yellow-600 text-white"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            Take Questionnaire
          </button>

          <button
            onClick={async () => {
              setMessage("⏳ Loading career recommendation ...");
              try {
                const token = localStorage.getItem("token");
                const res = await getRecommendation(token);
                setMessage("✅ Recommendation request sent successfully!");
              } catch (err) {
                setMessage(`❌ Failed to send recommendation: ${err.message}`);
              }
            }}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-6 py-2 rounded-lg transition w-full"
          >
            Check Career Recommendation
          </button>


          <button
            onClick={onLogout}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-2 rounded-lg transition w-full"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}
