"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LockKey, PawPrint, Eye, EyeSlash } from "@phosphor-icons/react";
import { Logo } from "@/components/Logo";
import { supabase } from "@/lib/supabase";

export default function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setUser("");
    setPass("");
  }, []);

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const username = user.trim();

    if (!username || !pass) {
      setError("Ingresa tu usuario y contraseña.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const { data, error: dbError } = await supabase
        .from("admin_users")
        .select("id, username, full_name, password_hash")
        .eq("username", username)
        .single();

      if (dbError || !data) {
        setError("Usuario o contraseña incorrectos.");
        setLoading(false);
        return;
      }

      if (data.password_hash !== pass) {
        setError("Usuario o contraseña incorrectos.");
        setLoading(false);
        return;
      }

      try {
        window.sessionStorage.setItem(
          "vetadomicilio:user",
          data.full_name || data.username
        );
      } catch {
        /* sessionStorage no disponible */
      }

      onSuccess();
    } catch {
      setError("No se pudo conectar con la base de datos. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-[100dvh] grid-cols-1 bg-mint lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-brand p-12 lg:flex">
        <Logo tone="white" />
        <div>
          <h1 className="font-display text-[52px] font-bold leading-[1.02] tracking-tight text-white">
            Panel de administración
          </h1>
          <p className="mt-5 max-w-[38ch] text-[17px] leading-relaxed text-mist">
            Citas, pacientes e inventario de la Dra. Claudia Gallardo en un solo lugar.
          </p>
        </div>
        <p className="text-[14px] text-mist/70">
          Dra. Claudia Gallardo · Comuna de Santiago, Chile
        </p>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[400px]">
          <span className="grid h-16 w-16 place-items-center rounded-t-full rounded-b-[14px] bg-support text-brand">
            <PawPrint size={30} weight="duotone" />
          </span>

          <h2 className="mt-6 font-display text-[32px] font-bold leading-tight tracking-tight text-ink">
            Inicia sesión
          </h2>
          <p className="mt-2 text-[15px] text-sage">
            Ingresa con tu usuario y contraseña de administración.
          </p>

          <form onSubmit={submitLogin} className="mt-8 flex flex-col gap-5">
            <label className="block">
              <span className="mb-1.5 block text-[14px] font-semibold text-ink">
                Usuario
              </span>
              <input
                value={user}
                onChange={(e) => setUser(e.target.value)}
                autoComplete="username"
                disabled={loading}
                className="w-full rounded-2xl border border-support bg-white px-4 py-3 text-[16px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:opacity-60"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[14px] font-semibold text-ink">
                Contraseña
              </span>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  autoComplete="current-password"
                  disabled={loading}
                  className="w-full rounded-2xl border border-support bg-white px-4 py-3 pr-12 text-[16px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((prev) => !prev)}
                  aria-label={showPass ? "Ocultar contraseña" : "Ver contraseña"}
                  className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-sage hover:text-brand"
                >
                  {showPass ? (
                    <EyeSlash size={20} weight="duotone" />
                  ) : (
                    <Eye size={20} weight="duotone" />
                  )}
                </button>
              </div>
            </label>

            {error && (
              <p className="rounded-2xl bg-coral/12 px-4 py-3 text-[14px] font-medium text-coral">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-coral px-6 py-3.5 text-[16px] font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              <LockKey size={18} weight="duotone" />
              {loading ? "Verificando..." : "Entrar al panel"}
            </button>
          </form>

          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 text-[15px] font-semibold text-brand hover:underline"
          >
            <ArrowLeft size={16} weight="bold" />
            Volver al sitio público
          </Link>
        </div>
      </div>
    </div>
  );
}