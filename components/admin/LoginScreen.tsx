"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LockKey, PawPrint, Key } from "@phosphor-icons/react";
import { Logo } from "@/components/Logo";

const PASS_KEY = "vetadomicilio:admin_pass:v1";
const MUST_CHANGE_KEY = "vetadomicilio:must_change_pass:v1";
const DEFAULT_USER = "admin";
const DEFAULT_PASS = "1234";

export default function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [step, setStep] = useState<"login" | "change">("login");
  const [error, setError] = useState("");

  useEffect(() => {
    setUser("");
    setPass("");
  }, []);

  const getStoredPass = () => {
    try {
      return window.localStorage.getItem(PASS_KEY) || DEFAULT_PASS;
    } catch {
      return DEFAULT_PASS;
    }
  };

  const getMustChange = () => {
    try {
      const val = window.localStorage.getItem(MUST_CHANGE_KEY);
      return val === null ? true : val === "1";
    } catch {
      return true;
    }
  };

  const submitLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const expectedPass = getStoredPass();
    if (user.trim() === DEFAULT_USER && pass === expectedPass) {
      setError("");
      if (getMustChange()) {
        setStep("change");
        return;
      }
      onSuccess();
      return;
    }
    setError(
      expectedPass === DEFAULT_PASS
        ? "Usuario o contraseña incorrectos. Usa admin / 1234."
        : "Usuario o contraseña incorrectos."
    );
  };

  const submitChangePass = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.trim().length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (newPass !== confirmPass) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    if (newPass === DEFAULT_PASS) {
      setError("Elige una contraseña distinta a la contraseña inicial (1234).");
      return;
    }
    try {
      window.localStorage.setItem(PASS_KEY, newPass);
      window.localStorage.setItem(MUST_CHANGE_KEY, "0");
    } catch {
      /* almacenamiento no disponible */
    }
    setError("");
    onSuccess();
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
            Los datos se guardan localmente en este navegador (localStorage).
          </p>
        </div>
        <p className="text-[14px] text-mist/70">
          Dra. Claudia Gallardo · Comuna de Santiago, Chile
        </p>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[400px]">
          <span className="grid h-16 w-16 place-items-center rounded-t-full rounded-b-[14px] bg-support text-brand">
            {step === "login" ? (
              <PawPrint size={30} weight="duotone" />
            ) : (
              <Key size={30} weight="duotone" />
            )}
          </span>

          {step === "login" ? (
            <>
              <h2 className="mt-6 font-display text-[32px] font-bold leading-tight tracking-tight text-ink">
                Inicia sesión
              </h2>
              <p className="mt-2 text-[15px] text-sage">
                Usuario <strong className="text-ink">admin</strong>. Si es tu primer ingreso,
                usa <strong className="text-ink">1234</strong> para crear tu contraseña nueva.
              </p>

              <form onSubmit={submitLogin} className="mt-8 flex flex-col gap-5">
                <label className="block">
                  <span className="mb-1.5 block text-[14px] font-semibold text-ink">
                    Usuario
                  </span>
                  <input
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                    placeholder="admin"
                    autoComplete="username"
                    className="w-full rounded-2xl border border-support bg-white px-4 py-3 text-[16px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[14px] font-semibold text-ink">
                    Contraseña
                  </span>
                  <input
                    type="password"
                    value={pass}
                    onChange={(e) => setPass(e.target.value)}
                    placeholder="••••"
                    autoComplete="current-password"
                    className="w-full rounded-2xl border border-support bg-white px-4 py-3 text-[16px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                  />
                </label>

                {error && (
                  <p className="rounded-2xl bg-coral/12 px-4 py-3 text-[14px] font-medium text-coral">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-coral px-6 py-3.5 text-[16px] font-semibold text-white transition-transform hover:-translate-y-0.5"
                >
                  <LockKey size={18} weight="duotone" />
                  Entrar al panel
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="mt-6 font-display text-[30px] font-bold leading-tight tracking-tight text-ink">
                Cambia tu contraseña
              </h2>
              <p className="mt-2 text-[15px] text-sage">
                Por seguridad, define una nueva contraseña para los próximos ingresos al panel.
              </p>

              <form onSubmit={submitChangePass} className="mt-8 flex flex-col gap-5">
                <label className="block">
                  <span className="mb-1.5 block text-[14px] font-semibold text-ink">
                    Nueva contraseña
                  </span>
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    autoComplete="new-password"
                    className="w-full rounded-2xl border border-support bg-white px-4 py-3 text-[16px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[14px] font-semibold text-ink">
                    Confirmar contraseña
                  </span>
                  <input
                    type="password"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Repite la nueva contraseña"
                    autoComplete="new-password"
                    className="w-full rounded-2xl border border-support bg-white px-4 py-3 text-[16px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                  />
                </label>

                {error && (
                  <p className="rounded-2xl bg-coral/12 px-4 py-3 text-[14px] font-medium text-coral">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-coral px-6 py-3.5 text-[16px] font-semibold text-white transition-transform hover:-translate-y-0.5"
                >
                  <Key size={18} weight="duotone" />
                  Guardar y entrar
                </button>
              </form>
            </>
          )}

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
