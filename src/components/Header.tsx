"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  Clock,
  ExternalLink,
  Flame,
  LogOut,
  Menu,
  Palette,
  Plus,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";

export function useCycleCountdown(endsAt?: string) {
  const [remaining, setRemaining] = useState({ d: 0, h: 0, m: 0, s: 0, expired: false });

  useEffect(() => {
    if (!endsAt) {
      setRemaining({ d: 0, h: 0, m: 0, s: 0, expired: true });
      return;
    }

    const calc = () => {
      const diff = new Date(endsAt).getTime() - Date.now();
      if (diff <= 0) {
        setRemaining({ d: 0, h: 0, m: 0, s: 0, expired: true });
        return;
      }
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setRemaining({ d, h, m, s, expired: false });
    };

    calc();
    const timer = setInterval(calc, 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  return remaining;
}

export default function Header() {
  const {
    view,
    setView,
    currentUser,
    activeCycle,
    posts,
    openAuthModal,
    openCreateModal,
    openProfile,
    openOfficialStore,
    switchDemoRole,
    logout,
  } = useBreakr();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const countdown = useCycleCountdown(activeCycle?.endsAt);

  const pendingCount = posts.filter((p) => p.status === "pending").length;

  return (
    <>
      {/* Faixa Superior Streetwear (Marquee) */}
      <div className="bg-breakr-lime text-black text-[11px] font-bold tracking-[0.22em] py-2 overflow-hidden whitespace-nowrap border-b border-black">
        <div className="animate-marquee inline-flex gap-10">
          <span>
            BREAKR CLUB • OVERSIZED STREETWEAR • BREAK RULES • VOTE E GANHE CUPONS • SUA ARTE NO DROP OFICIAL •
          </span>
          <span>
            BREAKR CLUB • OVERSIZED STREETWEAR • BREAK RULES • VOTE E GANHE CUPONS • SUA ARTE NO DROP OFICIAL •
          </span>
          <span>
            BREAKR CLUB • OVERSIZED STREETWEAR • BREAK RULES • VOTE E GANHE CUPONS • SUA ARTE NO DROP OFICIAL •
          </span>
        </div>
      </div>

      {/* Cabeçalho Fixo */}
      <header className="sticky top-0 z-40 bg-breakr-dark/95 backdrop-blur-md border-b border-white/15">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-16 md:h-[72px] flex items-center justify-between gap-3">
          {/* Marca / Logo */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                setView("home");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="text-left group flex items-baseline gap-2"
              aria-label="Ir para a página inicial da Breakr Club"
            >
              <span className="font-display text-[26px] md:text-[32px] tracking-[0.03em] leading-none text-white group-hover:text-breakr-lime transition-colors">
                BREAKR
              </span>
              <span className="text-[10px] md:text-[11px] font-bold tracking-[0.26em] bg-breakr-concrete text-black px-2 py-0.5 uppercase">
                CLUB
              </span>
            </button>

            {activeCycle && (
              <div className="hidden xl:flex items-center gap-2 text-[11px] font-semibold tracking-widest bg-white/5 border border-white/15 px-3 py-1.5 text-white/90">
                <span className="w-2 h-2 rounded-full bg-breakr-lime animate-pulse" />
                <span>CICLO #{String(activeCycle.number).padStart(2, "0")}</span>
                <span className="text-white/40">|</span>
                <Clock className="w-3.5 h-3.5 text-breakr-lime" />
                <span>
                  {countdown.d}d {String(countdown.h).padStart(2, "0")}h{" "}
                  {String(countdown.m).padStart(2, "0")}m
                </span>
              </div>
            )}
          </div>

          {/* Ações Direitas */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Atalho rápido de perfil de demonstração/teste */}
            <div className="hidden lg:flex items-center bg-breakr-card border border-white/15 text-[10px] font-bold uppercase tracking-wider p-0.5">
              <button
                onClick={() => switchDemoRole("visitor")}
                className={`px-2 py-1 transition ${
                  !currentUser
                    ? "bg-breakr-concrete text-black"
                    : "text-white/60 hover:text-white"
                }`}
                title="Testar visão de visitante sem cadastro"
              >
                Visitante
              </button>
              <button
                onClick={() => switchDemoRole("member")}
                className={`px-2 py-1 transition ${
                  currentUser && currentUser.role === "member"
                    ? "bg-breakr-lime text-black"
                    : "text-white/60 hover:text-white"
                }`}
                title="Testar visão de cliente logado"
              >
                Cliente
              </button>
              <button
                onClick={() => switchDemoRole("admin")}
                className={`px-2 py-1 transition ${
                  currentUser?.role === "admin"
                    ? "bg-breakr-red text-white"
                    : "text-white/60 hover:text-white"
                }`}
                title="Testar visão do Gestor Breakr (Painel Admin)"
              >
                Gestor
              </button>
            </div>

            <button
              onClick={() => openOfficialStore("header_loja")}
              className="bg-breakr-concrete text-black hover:bg-breakr-lime transition-colors px-3.5 md:px-5 py-2 text-[11px] md:text-[12px] font-extrabold uppercase tracking-widest flex items-center gap-1.5"
            >
              <span>LOJA</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() =>
                openCreateModal(view === "arte" ? "arte" : "quebre")
              }
              className="hidden sm:flex items-center gap-1.5 bg-breakr-lime text-black hover:bg-white transition-colors px-4 py-2 text-[12px] font-extrabold uppercase tracking-widest"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>PUBLICAR</span>
            </button>

            {currentUser ? (
              <div className="flex items-center gap-1.5">
                {currentUser.role === "admin" && (
                  <button
                    onClick={() => setView("admin")}
                    className={`relative px-2.5 py-2 border text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition ${
                      view === "admin"
                        ? "bg-breakr-red border-breakr-red text-white"
                        : "border-white/25 hover:border-breakr-lime text-white"
                    }`}
                    title="Abrir Painel Administrativo"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span className="hidden md:inline">Admin</span>
                    {pendingCount > 0 && (
                      <span className="bg-breakr-lime text-black text-[10px] font-black px-1.5 rounded-full">
                        {pendingCount}
                      </span>
                    )}
                  </button>
                )}

                <button
                  onClick={() => openProfile(currentUser.username)}
                  className="flex items-center gap-2 border border-white/20 bg-breakr-card hover:border-breakr-lime px-2.5 py-1.5 transition"
                  title={`Meu perfil (@${currentUser.username})`}
                >
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.username}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span className="hidden md:inline text-[12px] font-bold truncate max-w-[110px]">
                    @{currentUser.username}
                  </span>
                </button>

                <button
                  onClick={logout}
                  className="hidden md:grid place-items-center w-9 h-9 border border-white/15 text-white/60 hover:text-white hover:border-white/40 transition"
                  title="Sair da conta"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => openAuthModal()}
                className="border border-white/30 hover:border-breakr-lime hover:text-breakr-lime px-3.5 py-2 text-[12px] font-bold uppercase tracking-widest flex items-center gap-1.5 transition"
              >
                <User className="w-3.5 h-3.5" />
                <span>ENTRAR / @</span>
              </button>
            )}

            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="sm:hidden w-9 h-9 grid place-items-center border border-white/20"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Barra de Abas Principais */}
        <nav
          aria-label="Navegação da Comunidade"
          className="border-t border-white/10 bg-[#121216]"
        >
          <div className="max-w-[1440px] mx-auto px-2 md:px-8 flex overflow-x-auto no-scrollbar">
            <button
              onClick={() => setView("home")}
              className={`px-3 md:px-5 py-3 text-[11px] md:text-[13px] font-extrabold uppercase tracking-widest whitespace-nowrap border-b-2 transition ${
                view === "home"
                  ? "border-white text-white bg-white/5"
                  : "border-transparent text-white/60 hover:text-white"
              }`}
            >
              INÍCIO
            </button>

            <button
              onClick={() => setView("quebre")}
              className={`px-3 md:px-5 py-3 text-[11px] md:text-[13px] font-extrabold uppercase tracking-widest whitespace-nowrap border-b-2 flex items-center gap-1.5 transition ${
                view === "quebre"
                  ? "border-breakr-lime text-breakr-lime bg-breakr-lime/10"
                  : "border-transparent text-white/70 hover:text-white"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>01. NÃO POSTE, QUEBRE</span>
            </button>

            <button
              onClick={() => setView("arte")}
              className={`px-3 md:px-5 py-3 text-[11px] md:text-[13px] font-extrabold uppercase tracking-widest whitespace-nowrap border-b-2 flex items-center gap-1.5 transition ${
                view === "arte"
                  ? "border-breakr-red text-white bg-breakr-red/15"
                  : "border-transparent text-white/70 hover:text-white"
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-breakr-red" />
              <span>02. SUA ARTE NA BREAKR</span>
            </button>

            <button
              onClick={() => setView("hall")}
              className={`px-3 md:px-5 py-3 text-[11px] md:text-[13px] font-extrabold uppercase tracking-widest whitespace-nowrap border-b-2 flex items-center gap-1.5 transition ${
                view === "hall"
                  ? "border-amber-400 text-amber-300 bg-amber-400/10"
                  : "border-transparent text-white/70 hover:text-white"
              }`}
            >
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>HALL DA FAMA</span>
            </button>
          </div>
        </nav>

        {/* Menu Mobile Expandido */}
        {mobileMenuOpen && (
          <div className="sm:hidden bg-breakr-card border-t border-white/15 p-4 space-y-3">
            <button
              onClick={() => {
                openCreateModal(view === "arte" ? "arte" : "quebre");
                setMobileMenuOpen(false);
              }}
              className="w-full bg-breakr-lime text-black py-3 font-extrabold uppercase tracking-widest text-[12px] flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> PUBLICAR FOTO OU ARTE
            </button>

            <div className="grid grid-cols-3 gap-1.5 pt-1">
              <button
                onClick={() => {
                  switchDemoRole("visitor");
                  setMobileMenuOpen(false);
                }}
                className="border border-white/15 py-2 text-[10px] font-bold uppercase"
              >
                Modo Visitante
              </button>
              <button
                onClick={() => {
                  switchDemoRole("member");
                  setMobileMenuOpen(false);
                }}
                className="border border-white/15 py-2 text-[10px] font-bold uppercase text-breakr-lime"
              >
                Modo Cliente
              </button>
              <button
                onClick={() => {
                  switchDemoRole("admin");
                  setView("admin");
                  setMobileMenuOpen(false);
                }}
                className="border border-white/15 py-2 text-[10px] font-bold uppercase text-breakr-red"
              >
                Modo Gestor
              </button>
            </div>

            {currentUser && (
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full border border-white/20 py-2.5 text-[11px] font-bold uppercase tracking-widest text-white/70"
              >
                Sair da conta (@{currentUser.username})
              </button>
            )}
          </div>
        )}
      </header>
    </>
  );
}
