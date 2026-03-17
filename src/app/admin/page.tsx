"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = () => {
    if (password === "WesternBarber2025!") {
      localStorage.setItem("admin_auth", "true");
      router.push("/admin/dashboard");
    } else {
      setError("Неверный пароль");
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">✂️</div>
          <div className="font-heading text-xs tracking-[0.25em] uppercase text-[#c9963a] mb-1">
            Western Barber Shop
          </div>
          <h1 className="font-display text-3xl font-bold text-[#f5f0e8]">
            Admin Panel
          </h1>
        </div>
        <div className="bg-[#222] border border-[rgba(201,150,58,0.2)] rounded p-8">
          <div className="mb-5">
            <label className="block font-heading text-xs tracking-widest uppercase text-[rgba(245,240,232,0.5)] mb-2">
              Пароль
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              placeholder="Введите пароль"
              className="w-full bg-[#1a1a1a] border border-[rgba(201,150,58,0.2)] focus:border-[#c9963a] rounded px-4 py-3 text-[#f5f0e8] text-sm outline-none transition-colors"
              autoFocus
            />
          </div>
          {error && (
            <div className="bg-[rgba(139,26,42,0.2)] border border-[#8b1a2a] text-[#f5f0e8] text-sm px-4 py-2 rounded mb-4">
              {error}
            </div>
          )}
          <button onClick={handleLogin} className="btn btn-primary w-full justify-center">
            Войти
          </button>
        </div>
        <p className="text-center text-[rgba(245,240,232,0.3)] text-xs mt-6">
          Только для персонала
        </p>
      </div>
    </div>
  );
}
