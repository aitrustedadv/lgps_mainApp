import React, { useEffect, useState } from "react";
import { getCaptcha, signIn } from "../api/api";

export default function SignIn() {
  const [form, setForm] = useState({
    email: "",
    password: "",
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
    } catch {
      setMessage("Failed to load captcha");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await signIn(form);
      setMessage(res.message);
      localStorage.setItem("token", res.token);
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-center">Sign In</h2>
        <input className="input" type="email" placeholder="Email"
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input className="input" type="password" placeholder="Password"
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />

        <div className="flex items-center justify-between mt-3">
          <div className="font-mono text-lg bg-gray-100 px-4 py-2 rounded">{captchaText}</div>
          <button type="button" onClick={loadCaptcha} className="text-blue-600 hover:underline">↻ Refresh</button>
        </div>

        <input className="input mt-2" placeholder="Enter Captcha"
          value={form.captcha_value} onChange={(e) => setForm({ ...form, captcha_value: e.target.value })} required />

        <button type="submit" className="btn-primary mt-4 w-full">Sign In</button>
        {message && <p className="text-center mt-4 text-sm text-red-500">{message}</p>}
      </form>
    </div>
  );
}
