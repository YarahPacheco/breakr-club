"use client";

import React, { useState } from "react";
import { CheckCircle2, ShieldCheck, Sparkles, UserCheck, X, XCircle } from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";

export default function AuthModal() {
  const {
    authModalOpen,
    authModalReason,
    closeAuthModal,
    profiles,
    registerUser,
    loginUser,
    setView,
  } = useBreakr();

  const [tab, setTab] = useState<"register" | "login">("register");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const normalizedUser = username
    .trim()
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9._]/g, "");

  const isTaken =
    normalizedUser.length >= 3 &&
    profiles.some((p) => p.username.toLowerCase() === normalizedUser);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await registerUser({
      email,
      username: normalizedUser,
      marketingOptIn,
      termsAccepted,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Não foi possível concluir o cadastro.");
    } else {
      setEmail("");
      setUsername("");
      setTermsAccepted(false);
      setMarketingOptIn(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await loginUser(loginIdentifier);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Não foi possível entrar.");
    } else {
      setLoginIdentifier("");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-[480px] bg-breakr-card border-2 border-white/20 shadow-[0_0_0_1px_#D2FF00] text-white p-6 md:p-8">
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 w-9 h-9 grid place-items-center border border-white/20 hover:bg-breakr-lime hover:text-black transition"
          aria-label="Fechar janela de acesso"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 bg-breakr-lime text-black px-2.5 py-0.5 text-[10px] font-extrabold tracking-widest uppercase mb-3">
          <Sparkles className="w-3 h-3" /> ACESSO RÁPIDO BREAKR CLUB
        </div>

        <h2
          id="auth-modal-title"
          className="font-display text-[28px] md:text-[34px] leading-none uppercase"
        >
          ENTRE NA DISPUTA
        </h2>
        <p className="mt-2 text-[13px] text-white/70 leading-relaxed">
          {authModalReason ||
            "Cadastro essencial em segundos: apenas seu e-mail e seu @ exclusivo."}
        </p>

        {/* Abas Criar Conta / Entrar */}
        <div className="mt-5 grid grid-cols-2 border border-white/15 bg-black p-1 gap-1">
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setError(null);
            }}
            className={`py-2.5 text-[11px] font-extrabold uppercase tracking-widest transition ${
              tab === "register"
                ? "bg-breakr-lime text-black"
                : "text-white/60 hover:text-white"
            }`}
          >
            Criar Meu @
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setError(null);
            }}
            className={`py-2.5 text-[11px] font-extrabold uppercase tracking-widest transition ${
              tab === "login"
                ? "bg-breakr-concrete text-black"
                : "text-white/60 hover:text-white"
            }`}
          >
            Já Tenho Conta
          </button>
        </div>

        {error && (
          <div className="mt-4 bg-breakr-red/20 border border-breakr-red text-white px-3.5 py-2.5 text-[12px] font-medium">
            {error}
          </div>
        )}

        {tab === "register" ? (
          <form onSubmit={handleRegister} className="mt-5 space-y-4">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-widest mb-1.5">
                SEU MELHOR E-MAIL *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@email.com"
                className="w-full bg-black border border-white/20 px-3.5 py-3 text-[14px] focus:outline-none focus:border-breakr-lime"
              />
              <span className="block text-[11px] text-white/45 mt-1">
                Usado para acesso e envio do seu cupom caso fique no Top 3.
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-widest mb-1.5">
                ESCOLHA SEU @USERNAME *
              </label>
              <div className="flex">
                <span className="bg-white/10 border border-r-0 border-white/20 px-3.5 grid place-items-center font-bold text-breakr-lime">
                  @
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) =>
                    setUsername(
                      e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, "")
                    )
                  }
                  placeholder="seu.nome"
                  maxLength={24}
                  className="flex-1 bg-black border border-white/20 px-3.5 py-3 text-[14px] font-bold focus:outline-none focus:border-breakr-lime"
                />
              </div>

              <div className="mt-1.5 text-[11px] flex items-center gap-1.5">
                {normalizedUser.length < 3 ? (
                  <span className="text-white/45">
                    Mínimo de 3 caracteres (letras, números, ponto ou _).
                  </span>
                ) : isTaken ? (
                  <span className="text-breakr-red font-bold inline-flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> @{normalizedUser} já está em uso
                  </span>
                ) : (
                  <span className="text-breakr-lime font-bold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> @{normalizedUser} disponível!
                  </span>
                )}
              </div>
            </div>

            {/* Consentimentos LGPD */}
            <div className="space-y-2.5 pt-1 border-t border-white/10">
              <label className="flex items-start gap-2.5 cursor-pointer text-[12px] text-white/80 leading-snug">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-1 accent-[#D2FF00]"
                />
                <span>
                  Li e concordo com os{" "}
                  <button
                    type="button"
                    onClick={() => {
                      closeAuthModal();
                      setView("terms");
                    }}
                    className="underline text-breakr-lime font-semibold"
                  >
                    Termos de Uso e Política de Privacidade (LGPD)
                  </button>{" "}
                  e declaro ter 16 anos ou mais. *
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer text-[12px] text-white/65 leading-snug">
                <input
                  type="checkbox"
                  checked={marketingOptIn}
                  onChange={(e) => setMarketingOptIn(e.target.checked)}
                  className="mt-1 accent-[#D2FF00]"
                />
                <span>
                  Quero receber cupons exclusivos e avisos de novos drops da
                  Breakr por e-mail (opcional).
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || isTaken || normalizedUser.length < 3}
              className="w-full bg-breakr-lime text-black hover:bg-white disabled:opacity-40 py-3.5 font-extrabold uppercase tracking-widest text-[13px] transition"
            >
              {submitting ? "CRIANDO CONTA..." : "CRIAR MEU @ E ENTRAR →"}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-white/45">
              <ShieldCheck className="w-3.5 h-3.5 text-breakr-lime" />
              <span>Dados protegidos conforme a LGPD (Lei nº 13.709/2018)</span>
            </div>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-widest mb-1.5">
                SEU E-MAIL OU @USERNAME
              </label>
              <input
                type="text"
                required
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="Ex: kai.breaks ou voce@email.com"
                className="w-full bg-black border border-white/20 px-3.5 py-3 text-[14px] focus:outline-none focus:border-breakr-lime"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-breakr-concrete text-black hover:bg-breakr-lime py-3.5 font-extrabold uppercase tracking-widest text-[13px] transition flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4" />
              <span>ENTRAR NA COMUNIDADE →</span>
            </button>

            {/* Atalhos rápidos para avaliação/demonstração */}
            <div className="pt-3 border-t border-white/10">
              <p className="text-[11px] text-white/45 mb-2 uppercase tracking-wider font-bold">
                Contas de teste rápido (Demonstração):
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => loginUser("kai.breaks")}
                  className="border border-white/15 hover:border-breakr-lime py-2 px-2 text-[11px] font-bold text-white/80"
                >
                  Cliente (@kai.breaks)
                </button>
                <button
                  type="button"
                  onClick={() => loginUser("gestao@breakrstore.com.br")}
                  className="border border-white/15 hover:border-breakr-red py-2 px-2 text-[11px] font-bold text-breakr-red"
                >
                  Gestor (@breakr.oficial)
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
