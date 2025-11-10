import React, { useEffect, useState } from "react";
import {
  getCaptcha,
  signUp,
  signIn,
  forgotPassword,
  resetPassword,
} from "../api/api";

export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("signin"); // signin | signup | forgot | reset
  const [form, setForm] = useState({
    email: "",
    password: "",
    password_confirm: "",
    full_name: "",
    dob: "",
    university: "",
    degree: "",
    captcha_id: "",
    captcha_value: "",
    token: "",
    new_password: "",
  });
  const [captchaText, setCaptchaText] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === "signin" || mode === "signup") loadCaptcha();
  }, [mode]);

  async function loadCaptcha() {
    try {
      const data = await getCaptcha();
      setForm((f) => ({ ...f, captcha_id: data.captcha_id }));
      setCaptchaText(data.captcha_text);
    } catch (err) {
      console.error("Captcha error:", err);
      setMessage("⚠️ Failed to load captcha");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (mode === "signup") {
        const res = await signUp(form);
        localStorage.setItem("token", res.token);
        if (res.profile)
          localStorage.setItem("profile", JSON.stringify(res.profile));
        setMessage("✅ Account created successfully");
        onLogin();

      } else if (mode === "signin") {
        const res = await signIn(form);
        localStorage.setItem("token", res.token);
        if (res.profile)
          localStorage.setItem("profile", JSON.stringify(res.profile));
        setMessage("✅ Signed in successfully");
        onLogin();

      } else if (mode === "forgot") {
        if (!form.email) {
          setMessage("⚠️ Please enter your email");
          return;
        }
        const res = await forgotPassword({ email: form.email });
        setMessage("📧 " + (res.message || "Reset link sent to your email"));
        // Optional: automatically go to reset form after link sent
        // setMode("reset");

      } else if (mode === "reset") {
        if (!form.token || !form.new_password) {
          setMessage("⚠️ Enter your reset token and new password");
          return;
        }
        const res = await resetPassword({
          token: form.token,
          new_password: form.new_password,
        });
        setMessage("✅ Password reset successfully");
        setMode("signin");
      }
    } catch (err) {
      console.error("Auth error:", err);
      setMessage("❌ " + (err.message || "Request failed"));
      if (mode === "signin" || mode === "signup") loadCaptcha();
    } finally {
      setLoading(false);
    }
  }

  const input = (name, placeholder, type = "text") => (
    <input
      className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
      type={type}
      placeholder={placeholder}
      value={form[name]}
      onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      required
    />
  );

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-md transition-all"
      >
        <h2 className="text-3xl font-extrabold mb-4 text-center text-blue-700 capitalize tracking-wide">
          {mode.replace("-", " ")}
        </h2>

        {mode === "signup" && (
          <>
            {input("full_name", "Full Name")}
            {input("dob", "Date of Birth", "date")}
            {input("university", "University")}
            {input("degree", "Degree / Field")}
          </>
        )}

        {(mode === "signin" || mode === "signup" || mode === "forgot") &&
          input("email", "Email", "email")}
        {(mode === "signin" || mode === "signup") &&
          input("password", "Password", "password")}
        {mode === "signup" &&
          input("password_confirm", "Confirm Password", "password")}

        {mode === "reset" && (
          <>
            {input("token", "Reset Token")}
            {input("new_password", "New Password", "password")}
          </>
        )}

        {(mode === "signin" || mode === "signup") && (
          <>
            <div className="flex items-center justify-between mt-3 mb-2">
              <div className="font-mono text-lg bg-gray-100 px-4 py-2 rounded border">
                {captchaText || "Loading..."}
              </div>
              <button
                type="button"
                onClick={loadCaptcha}
                className="text-blue-600 hover:underline text-sm font-medium"
              >
                ↻ Refresh
              </button>
            </div>
            {input("captcha_value", "Enter Captcha")}
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`${
            loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
          } text-white font-semibold py-2 px-4 rounded-lg w-full mt-3 transition`}
        >
          {loading
            ? "Processing..."
            : mode === "signup"
            ? "Sign Up"
            : mode === "signin"
            ? "Sign In"
            : mode === "forgot"
            ? "Send Reset Link"
            : "Reset Password"}
        </button>

        <div className="text-center mt-4 text-sm text-gray-600 space-y-1">
          {mode !== "signin" && (
            <button
              type="button"
              onClick={() => setMode("signin")}
              className="text-blue-600 hover:underline block w-full"
            >
              ← Back to Sign In
            </button>
          )}

          {mode === "signin" && (
            <>
              <button
                type="button"
                onClick={() => setMode("forgot")}
                className="text-blue-600 hover:underline block w-full"
              >
                Forgot Password?
              </button>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="text-blue-600 hover:underline block w-full"
              >
                Create Account
              </button>
            </>
          )}
        </div>

        {message && (
          <p
            className={`text-center mt-4 text-sm font-medium ${
              message.startsWith("✅") || message.startsWith("📧")
                ? "text-green-600"
                : "text-red-500"
            }`}
          >
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
