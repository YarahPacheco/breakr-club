"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";
import TermsOverlayModal from "@/components/TermsOverlayModal";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function AuthModal() {
  const {
    authModalOpen,
    authModalReason,
    closeAuthModal,
    profiles,
    registerUser,
    loginUser,
    resetUserPassword,
  } = useBreakr();

  const [tab, setTab] = useState<"register" | "login" | "recover">("register");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Estado para Recuperação de Senha
  const [recoverEmail, setRecoverEmail] = useState("");
  const [recoverUsername, setRecoverUsername] = useState("");
  const [recoverNewPass, setRecoverNewPass] = useState("");
  const [showRecoverPass, setShowRecoverPass] = useState(false);
  const [recoverSuccessMsg, setRecoverSuccessMsg] = useState<string | null>(null);

  const [termsReaderOpen, setTermsReaderOpen] = useState(false);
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
      password,
      marketingOptIn,
      termsAccepted,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Não foi possível concluir o cadastro.");
    } else {
      setEmail("");
      setUsername("");
      setPassword("");
      setTermsAccepted(false);
      setMarketingOptIn(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await loginUser(loginIdentifier, loginPassword);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Não foi possível entrar.");
    } else {
      setLoginIdentifier("");
      setLoginPassword("");
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRecoverSuccessMsg(null);
    setSubmitting(true);
    const res = await resetUserPassword(
      recoverEmail,
      recoverUsername,
      recoverNewPass
    );
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Não foi possível redefinir a senha.");
    } else if (res.message) {
      setRecoverSuccessMsg(res.message);
    } else {
      setRecoverEmail("");
      setRecoverUsername("");
      setRecoverNewPass("");
    }
  };

  return (
    <>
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
            <Sparkles className="w-3 h-3" /> ACESSO SEGURO BREAKR CLUB
          </div>

          <h2
            id="auth-modal-title"
            className="font-display text-[32px] md:text-[38px] leading-none uppercase"
          >
            {tab === "recover" ? "RECUPERAR SENHA" : "ENTRE NA DISPUTA"}
          </h2>
          <p className="mt-2 text-[13px] text-white/75 leading-relaxed">
            {tab === "recover"
              ? "Esqueceu ou digitou errado? Redefina o acesso à sua conta abaixo."
              : authModalReason ||
                "Cadastro rápido: apenas seu e-mail, seu @ exclusivo e uma senha segura."}
          </p>

          {/* Abas Criar Conta / Entrar */}
          <div className="mt-5 grid grid-cols-2 border border-white/15 bg-black p-1 gap-1">
            <button
              type="button"
              onClick={() => {
                setTab("register");
                setError(null);
                setRecoverSuccessMsg(null);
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
                setRecoverSuccessMsg(null);
              }}
              className={`py-2.5 text-[11px] font-extrabold uppercase tracking-widest transition ${
                tab === "login" || tab === "recover"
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

          {recoverSuccessMsg && (
            <div className="mt-4 bg-breakr-lime/20 border border-breakr-lime text-breakr-lime px-3.5 py-2.5 text-[12px] font-bold">
              {recoverSuccessMsg}
            </div>
          )}

          {tab === "register" && (
            <form onSubmit={handleRegister} className="mt-5 space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                  SEU MELHOR E-MAIL *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                  className="w-full bg-black border border-white/20 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-breakr-lime"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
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
                    className="flex-1 bg-black border border-white/20 px-3.5 py-2.5 text-[14px] font-bold focus:outline-none focus:border-breakr-lime"
                  />
                </div>

                <div className="mt-1 text-[11px] flex items-center gap-1.5">
                  {normalizedUser.length < 3 ? (
                    <span className="text-white/50">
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

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                  CRIE UMA SENHA (MÍN. 6 CARACTERES) *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full bg-black border border-white/20 pl-10 pr-10 py-2.5 text-[14px] focus:outline-none focus:border-breakr-lime"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/55 hover:text-white"
                    aria-label="Mostrar ou ocultar senha"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Consentimentos LGPD */}
              <div className="space-y-2.5 pt-1 border-t border-white/10">
                <label className="flex items-start gap-2.5 cursor-pointer text-[12px] text-white/85 leading-snug">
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
                      onClick={() => setTermsReaderOpen(true)}
                      className="underline text-breakr-lime font-bold"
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
                    Quero receber cupons exclusivos e avisos de lançamentos da
                    Breakr por e-mail (opcional).
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={
                  submitting ||
                  isTaken ||
                  normalizedUser.length < 3 ||
                  password.length < 6
                }
                className="w-full bg-breakr-lime text-black hover:bg-white disabled:opacity-40 py-3.5 font-extrabold uppercase tracking-wider text-[13px] transition"
              >
                {submitting ? "CRIANDO CONTA..." : "CRIAR CONTA E ENTRAR →"}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-white/50">
                <ShieldCheck className="w-3.5 h-3.5 text-breakr-lime" />
                <span>Dados protegidos conforme a LGPD (Lei nº 13.709/2018)</span>
              </div>
            </form>
          )}

          {tab === "login" && (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                  SEU E-MAIL OU @USERNAME *
                </label>
                <input
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="Ex: kai.breaks ou voce@email.com"
                  className="w-full bg-black border border-white/20 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-breakr-lime"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider">
                    SUA SENHA *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setTab("recover");
                    }}
                    className="text-[11px] font-bold text-breakr-lime underline hover:text-white"
                  >
                    Esqueci minha senha
                  </button>
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full bg-black border border-white/20 pl-10 pr-10 py-2.5 text-[14px] focus:outline-none focus:border-breakr-lime"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/55 hover:text-white"
                    aria-label="Mostrar ou ocultar senha"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-breakr-concrete text-black hover:bg-breakr-lime py-3.5 font-extrabold uppercase tracking-wider text-[13px] transition flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>ENTRAR NA MINHA CONTA →</span>
              </button>

              {/* Atalhos rápidos para avaliação/demonstração */}
              <div className="pt-3 border-t border-white/10">
                <p className="text-[11px] text-white/50 mb-2 uppercase tracking-wider font-bold">
                  Acesso rápido de demonstração (senha padrão: 123456):
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => loginUser("kai.breaks", "123456")}
                    className="border border-white/15 hover:border-breakr-lime py-2 px-2 text-[11px] font-bold text-white/85"
                  >
                    Cliente (@kai.breaks)
                  </button>
                  <button
                    type="button"
                    onClick={() => loginUser("breakr2025@gmail.com", "123456")}
                    className="border border-white/15 hover:border-breakr-red py-2 px-2 text-[11px] font-bold text-breakr-red"
                  >
                    Gestor (@breakr.oficial)
                  </button>
                </div>
              </div>
            </form>
          )}

          {tab === "recover" && (
            <form onSubmit={handleRecover} className="mt-5 space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                  E-MAIL CADASTRADO *
                </label>
                <input
                  type="email"
                  required
                  value={recoverEmail}
                  onChange={(e) => setRecoverEmail(e.target.value)}
                  placeholder="voce@email.com"
                  className="w-full bg-black border border-white/20 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-breakr-lime"
                />
              </div>

              {!isSupabaseConfigured && (
                <>
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                      CONFIRME SEU @USERNAME *
                    </label>
                    <input
                      type="text"
                      required
                      value={recoverUsername}
                      onChange={(e) => setRecoverUsername(e.target.value)}
                      placeholder="Ex: kai.breaks"
                      className="w-full bg-black border border-white/20 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-breakr-lime"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                      DEFINA SUA NOVA SENHA (MÍN. 6 CARACTERES) *
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showRecoverPass ? "text" : "password"}
                        required
                        minLength={6}
                        value={recoverNewPass}
                        onChange={(e) => setRecoverNewPass(e.target.value)}
                        placeholder="Nova senha"
                        className="w-full bg-black border border-white/20 pl-10 pr-10 py-2.5 text-[14px] focus:outline-none focus:border-breakr-lime"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRecoverPass((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/55 hover:text-white"
                      >
                        {showRecoverPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-breakr-lime text-black hover:bg-white py-3.5 font-extrabold uppercase tracking-wider text-[13px] transition"
              >
                {isSupabaseConfigured
                  ? "ENVIAR LINK DE RECUPERAÇÃO POR E-MAIL"
                  : "REDEFINIR SENHA E ENTRAR →"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setTab("login");
                }}
                className="w-full border border-white/20 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white/75 hover:text-white"
              >
                ← Voltar para o Login
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Modal de leitura dos Termos */}
      <TermsOverlayModal
        open={termsReaderOpen}
        onClose={() => setTermsReaderOpen(false)}
        onAccept={() => setTermsAccepted(true)}
      />
    </>
  );
}
