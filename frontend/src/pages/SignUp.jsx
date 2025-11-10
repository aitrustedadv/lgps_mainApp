import React, { useEffect, useState } from "react";
import { getCaptcha, signUp } from "../api/api";

export default function SignUp() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    password_confirm: "",
    full_name: "",
    dob: "",
    gender: "",
    captcha_id: "",
    captcha_value: "",
  });

  const [captchaText, setCaptchaText] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadCaptcha();
  }, []);

  async function loadCaptcha() {
    try {
      const data = await getCaptcha();
      setForm((f) => ({ ...f, captcha_id: data.captcha_id }));
      setCaptchaText(data.captcha_text);
    } catch (err) {
      setMessage("Failed to load captcha");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.gender) {
      setMessage("Please select your gender");
      return;
    }
    try {
      const res = await signUp(form);
      setMessage(res.message);
      localStorage.setItem("token", res.token);
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-md rounded-xl p-8 w-full max-w-md space-y-4"
      >
        <h2 className="text-2xl font-bold text-center mb-4">Sign Up</h2>

        {/* Full Name */}
        <input
          className="border rounded-lg px-3 py-2 w-full"
          placeholder="Full Name"
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          required
        />

        {/* Email */}
        <input
          className="border rounded-lg px-3 py-2 w-full"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />

        {/* DOB + Gender (inline) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
          <div className="flex-1">
            <label className="text-gray-700 font-semibold">Date of Birth</label>
            <input
              className="border rounded-lg px-3 py-2 w-full mt-1"
              type="date"
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
              required
            />
          </div>

          <div className="flex-1 mt-3 sm:mt-6">
            <label className="text-gray-700 font-semibold">Gender</label>
            <div className="flex items-center gap-3 mt-1">
              {["Female", "Male", "Other"].map((g) => (
                <label key={g} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="gender"
                    value={g.toLowerCase()}
                    checked={form.gender === g.toLowerCase()}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    required
                    className="h-4 w-4 accent-blue-600"
                  />
                  <span className="text-gray-700 text-sm">{g}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Password */}
        <input
          className="border rounded-lg px-3 py-2 w-full"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />

        {/* Confirm Password */}
        <input
          className="border rounded-lg px-3 py-2 w-full"
          type="password"
          placeholder="Confirm Password"
          value={form.password_confirm}
          onChange={(e) =>
            setForm({ ...form, password_confirm: e.target.value })
          }
          required
        />

        {/* Captcha */}
        <div className="flex items-center justify-between mt-3">
          <div className="font-mono text-lg bg-gray-100 px-4 py-2 rounded">
            {captchaText}
          </div>
          <button
            type="button"
            onClick={loadCaptcha}
            className="text-blue-600 hover:underline"
          >
            ↻ Refresh
          </button>
        </div>

        <input
          className="border rounded-lg px-3 py-2 w-full mt-2"
          placeholder="Enter Captcha"
          value={form.captcha_value}
          onChange={(e) => setForm({ ...form, captcha_value: e.target.value })}
          required
        />

        {/* Submit Button */}
        <button
          type="submit"
          className="bg-blue-600 text-white rounded-lg px-4 py-2 w-full mt-4 hover:bg-blue-700"
        >
          Sign Up
        </button>

        {message && (
          <p className="text-center mt-4 text-sm text-red-500">{message}</p>
        )}
      </form>
    </div>
  );
}
