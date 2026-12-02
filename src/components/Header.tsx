"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Award,
  ChevronRight,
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
import BreakrLogo from "@/components/BreakrLogo";
import { isSupabaseConfigured } from "@/lib/supabase";

export function useCycleCountdown(endsAt?: string, startsAt?: string) {
  const [remaining, setRemaining] = useState({
    d: 0,
    h: 0,
    m: 0,
    s: 0,
    progressPct: 35,
    expired: false,
  });

  useEffect(() => {
    if (!endsAt) {
      setRemaining({ d: 0, h: 0, m: 0, s: 0, progressPct: 0, expired: true });
      return;
    }

    const calc = () => {
      const endMs = new Date(endsAt).getTime();
      const startMs = startsAt
        ? new Date(startsAt).getTime()
        : endMs - 15 * 24 * 3600 * 1000;
      const nowMs = Date.now();
      const diff = endMs - nowMs;

      if (diff <= 0) {
        setRemaining({ d: 0, h: 0, m: 0, s: 0, progressPct: 0, expired: true });
        return;
      }

      const total = Math.max(1, endMs - startMs);
      const pct = Math.min(100, Math.max(3, Math.round((diff / total) * 100)));

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setRemaining({ d, h, m, s, progressPct: pct, expired: false });
    };

    calc();
    const timer = setInterval(calc, 1000);
    return () => clearInterval(timer);
  }, [endsAt, startsAt]);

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
  const navScrollRef = useRef<HTMLDivElement | null>(null);
  const countdown = useCycleCountdown(activeCycle?.endsAt, activeCycle?.startsAt);

  const pendingCount = posts.filter((p) => p.status === "pending").length;

  const scrollTabsRight = () => {
    if (!navScrollRef.current) return;
    const el = navScrollRef.current;
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 15) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      el.scrollBy({ left: 170, behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Faixa Superior em Movimento */}
      <div className="bg-breakr-lime text-black text-[11px] font-extrabold tracking-[0.18em] py-2 overflow-hidden whitespace-nowrap border-b border-black">
        <div className="animate-marquee inline-flex gap-10">
          <span>
            BREAKR É ATITUDE • STREETWEAR URBANO • POSTE E CONCORRA A PRÊMIOS • SUA ARTE ESTAMPADA • MOVIMENTO É LIBERDADE •
          </span>
          <span>
            BREAKR É ATITUDE • STREETWEAR URBANO • POSTE E CONCORRA A PRÊMIOS • SUA ARTE ESTAMPADA • MOVIMENTO É LIBERDADE •
          </span>
          <span>
            BREAKR É ATITUDE • STREETWEAR URBANO • POSTE E CONCORRA A PRÊMIOS • SUA ARTE ESTAMPADA • MOVIMENTO É LIBERDADE •
          </span>
        </div>
      </div>

      {/* Cabeçalho Principal */}
      <header className="sticky top-0 z-40 bg-breakr-dark/95 backdrop-blur-md border-b border-white/15">
        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-6 md:px-8 h-[64px] md:h-[80px] flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Logo Oficial Breakr Responsiva + Timer Fixo */}
          <div className="flex items-center gap-3 md:gap-5 shrink-0">
            <button
              onClick={() => {
                setView("home");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="text-left hover:opacity-90 transition shrink-0"
              aria-label="Ir para a página inicial da Breakr Club"
            >
              <BreakrLogo className="h-7 min-[400px]:h-8 sm:h-10 md:h-12 w-auto" />
            </button>

            {activeCycle && (
              <div className="hidden lg:flex items-center gap-2 text-[12px] font-semibold tracking-wider bg-white/5 border border-white/15 px-3.5 py-1.5 text-white/85">
                <span className="w-2 h-2 rounded-full bg-breakr-lime animate-pulse" />
                <span>CICLO #{String(activeCycle.number).padStart(2, "0")}</span>
                <span className="text-white/30">|</span>
                <Clock className="w-3.5 h-3.5 text-breakr-lime" />
                <span>
                  {countdown.d}d {String(countdown.h).padStart(2, "0")}h{" "}
                  {String(countdown.m).padStart(2, "0")}m
                </span>
              </div>
            )}
          </div>

          {/* Botões Simétricos (Mesma altura h-9 no mobile!) */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {/* Atalho rápido de perfil de demonstração (apenas em ambiente sem banco conectado) */}
            {!isSupabaseConfigured && (
              <div className="hidden lg:flex items-center bg-breakr-card border border-white/15 text-[10px] font-bold uppercase tracking-wider h-9 p-0.5">
              <button
                onClick={() => switchDemoRole("visitor")}
                className={`px-2.5 h-full transition ${
                  !currentUser
                    ? "bg-breakr-concrete text-black"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Visitante
              </button>
              <button
                onClick={() => switchDemoRole("member")}
                className={`px-2.5 h-full transition ${
                  currentUser && currentUser.role === "member"
                    ? "bg-breakr-lime text-black"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Cliente
              </button>
              <button
                onClick={() => switchDemoRole("admin")}
                className={`px-2.5 h-full transition ${
                  currentUser?.role === "admin"
                    ? "bg-breakr-red text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Gestor
              </button>
            </div>
            )}

            <button
              onClick={() => openOfficialStore("header_loja")}
              className="h-9 px-2.5 sm:px-4 bg-breakr-concrete text-black hover:bg-breakr-lime border border-breakr-concrete hover:border-breakr-lime transition-colors text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1"
            >
              <span>LOJA</span>
              <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </button>

            <button
              onClick={() =>
                openCreateModal(view === "arte" ? "arte" : "quebre")
              }
              className="hidden sm:inline-flex h-9 px-4 items-center justify-center gap-1.5 bg-breakr-lime text-black hover:bg-white transition-colors text-[11px] font-extrabold uppercase tracking-wider"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>PUBLICAR</span>
            </button>

            {currentUser ? (
              <div className="flex items-center gap-1.5">
                {currentUser.role === "admin" && (
                  <button
                    onClick={() => setView("admin")}
                    className={`relative h-9 px-2.5 border text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition ${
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
                  className="h-9 px-2.5 flex items-center gap-2 border border-white/25 bg-breakr-card hover:border-breakr-lime transition"
                  title={`Meu perfil (@${currentUser.username})`}
                >
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.username}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span className="hidden md:inline text-[12px] font-bold truncate max-w-[110px]">
                    @{currentUser.username}
                  </span>
                </button>

                <button
                  onClick={logout}
                  className="hidden md:grid place-items-center w-9 h-9 border border-white/20 text-white/65 hover:text-white hover:border-white/40 transition"
                  title="Sair da conta"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => openAuthModal()}
                className="h-9 px-2.5 sm:px-4 border border-white/35 bg-breakr-card hover:border-breakr-lime hover:text-breakr-lime text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1 transition"
              >
                <User className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>ENTRAR</span>
              </button>
            )}

            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="sm:hidden w-9 h-9 grid place-items-center border border-white/35 bg-breakr-card"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Barra de Abas com Indicador Visual de Deslize (Seta Verde no Mobile) */}
        <nav
          aria-label="Navegação da Comunidade"
          className="relative border-t border-white/10 bg-[#121216]"
        >
          <div
            ref={navScrollRef}
            className="max-w-[1440px] mx-auto pl-2 pr-11 sm:px-6 md:px-8 flex overflow-x-auto no-scrollbar scroll-smooth"
          >
            <button
              onClick={() => setView("home")}
              className={`px-3 md:px-5 py-3 text-[11px] md:text-[12px] font-extrabold uppercase tracking-wider whitespace-nowrap border-b-2 transition ${
                view === "home"
                  ? "border-white text-white bg-white/5"
                  : "border-transparent text-white/65 hover:text-white"
              }`}
            >
              INÍCIO
            </button>

            <button
              onClick={() => setView("quebre")}
              className={`px-3 md:px-5 py-3 text-[11px] md:text-[12px] font-extrabold uppercase tracking-wider whitespace-nowrap border-b-2 flex items-center gap-1.5 transition ${
                view === "quebre"
                  ? "border-breakr-lime text-breakr-lime bg-breakr-lime/10"
                  : "border-transparent text-white/75 hover:text-white"
              }`}
            >
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span>01. NÃO POSTE, QUEBRE</span>
            </button>

            <button
              onClick={() => setView("arte")}
              className={`px-3 md:px-5 py-3 text-[11px] md:text-[12px] font-extrabold uppercase tracking-wider whitespace-nowrap border-b-2 flex items-center gap-1.5 transition ${
                view === "arte"
                  ? "border-breakr-red text-white bg-breakr-red/15"
                  : "border-transparent text-white/75 hover:text-white"
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-breakr-red shrink-0" />
              <span>02. SUA ARTE NA BREAKR</span>
            </button>

            <button
              onClick={() => setView("hall")}
              className={`px-3 md:px-5 py-3 text-[11px] md:text-[12px] font-extrabold uppercase tracking-wider whitespace-nowrap border-b-2 flex items-center gap-1.5 transition ${
                view === "hall"
                  ? "border-amber-400 text-amber-300 bg-amber-400/10"
                  : "border-transparent text-white/75 hover:text-white"
              }`}
            >
              <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>HALL DA FAMA</span>
            </button>
          </div>

          {/* Indicador Mobile (Seta Verde mostrando que a barra desliza) */}
          <div className="sm:hidden pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#121216] via-[#121216]/90 to-transparent flex items-center justify-end pr-1.5">
            <button
              type="button"
              onClick={scrollTabsRight}
              aria-label="Deslizar abas para o lado"
              className="pointer-events-auto w-7 h-7 rounded-full bg-breakr-lime text-black grid place-items-center shadow-md active:scale-95 transition"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.75]" />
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
              className="w-full bg-breakr-lime text-black py-3 font-extrabold uppercase tracking-wider text-[12px] flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> PUBLICAR FOTO OU ARTE
            </button>

            {!isSupabaseConfigured && (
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
            )}

            {currentUser && (
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full border border-white/20 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white/70"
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
