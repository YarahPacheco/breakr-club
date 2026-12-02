"use client";

import React from "react";
import {
  ArrowUpRight,
  Award,
  Crown,
  ExternalLink,
  Flame,
  Heart,
  Palette,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";
import { useCycleCountdown } from "@/components/Header";
import { Universe } from "@/types/database";

export default function HomeView() {
  const {
    setView,
    activeCycle,
    posts,
    hallOfFame,
    openCreateModal,
    openOfficialStore,
    setSelectedPostId,
  } = useBreakr();

  const countdown = useCycleCountdown(
    activeCycle?.endsAt,
    activeCycle?.startsAt
  );

  const getUniverseTop = (universe: Universe) =>
    [...posts]
      .filter(
        (p) =>
          (!activeCycle || p.cycleId === activeCycle.id) &&
          p.universe === universe &&
          p.status === "approved"
      )
      .sort((a, b) => b.likes - a.likes);

  const quebrePosts = getUniverseTop("quebre");
  const artePosts = getUniverseTop("arte");

  // Exibe na Home os dois 1º colocados (Aba 1 e Aba 2) do último ciclo encerrado
  const top1Winners = hallOfFame.filter((h) => h.rank === 1).slice(0, 2);

  return (
    <div className="space-y-14 md:space-y-20">
      {/* HERO PRINCIPAL */}
      <section className="pt-6 md:pt-10 grid lg:grid-cols-[1.18fr_0.82fr] gap-8 items-start">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3 py-1 text-[11px] font-extrabold tracking-[0.18em] uppercase text-breakr-lime mb-4">
            <Sparkles className="w-3.5 h-3.5" /> COMUNIDADE OFICIAL BREAKR
          </div>

          <h1 className="font-display text-[48px] sm:text-[68px] xl:text-[84px] leading-[0.88] uppercase text-white">
            ATITUDE REAL.
            <br />
            ARTE AUTORAL.
            <br />
            <span className="text-breakr-lime">BREAK RULES.</span>
          </h1>

          {/* Texto de apoio em alto contraste para leitura clara */}
          <p className="mt-5 text-[15px] md:text-[17px] text-[#F4F4F0] font-medium max-w-[54ch] leading-relaxed">
            O ponto de encontro de quem veste{" "}
            <strong className="text-breakr-lime">Breakr</strong>.
            <br />
            Publique fotos vivendo no limite ou envie sua arte autoral para
            inspirar novas estampas da marca. Os mais votados de cada ciclo
            podem levar cupons, vouchers, peças oficiais e aparecerão nas redes
            sociais da Breakr.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              onClick={() => setView("quebre")}
              className="bg-breakr-lime text-black hover:bg-white transition-colors px-5 py-3.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-2"
            >
              <Flame className="w-4 h-4" />
              <span>01. NÃO POSTE, QUEBRE</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setView("arte")}
              className="bg-breakr-red text-white hover:bg-white hover:text-black transition-colors px-5 py-3.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-2"
            >
              <Palette className="w-4 h-4" />
              <span>02. SUA ARTE NA BREAKR</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => openCreateModal("quebre")}
              className="border border-white/35 bg-breakr-card hover:border-breakr-lime hover:text-breakr-lime px-5 py-3.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" />
              <span>PARTICIPAR AGORA</span>
            </button>
          </div>
        </div>

        {/* BLOCO DO TEMPORIZADOR + PREMIAÇÕES (Compacto, alinhado e com barra de progresso) */}
        <div className="border-2 border-white/20 bg-breakr-card overflow-hidden">
          {/* Topo Claro do Cronômetro com Barra Verde-Lima */}
          <div className="bg-breakr-concrete text-black p-5 border-b-2 border-black">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em]">
                {activeCycle ? "CICLO ATUAL TERMINA EM" : "CICLO ENCERRADO"}
              </span>
              {activeCycle && (
                <span className="inline-flex items-center gap-1.5 bg-black text-breakr-lime px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-breakr-lime animate-pulse" />
                  CICLO #{String(activeCycle.number).padStart(2, "0")}
                </span>
              )}
            </div>

            {activeCycle ? (
              <>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { v: countdown.d, l: "DIAS" },
                    { v: countdown.h, l: "HORAS" },
                    { v: countdown.m, l: "MIN" },
                    { v: countdown.s, l: "SEG" },
                  ].map((item) => (
                    <div
                      key={item.l}
                      className="bg-black text-white py-2.5 px-2 text-center"
                    >
                      <div className="font-display text-[24px] sm:text-[28px] leading-none">
                        {String(item.v).padStart(2, "0")}
                      </div>
                      <div className="text-[9px] font-bold tracking-widest text-white/65 mt-1">
                        {item.l}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Barrinha de progresso verde-lima (estilo Protótipo 1) */}
                <div className="mt-3 h-2 bg-black/15 w-full overflow-hidden">
                  <div
                    className="h-full bg-breakr-lime border-r-2 border-black transition-all duration-500"
                    style={{ width: `${countdown.progressPct}%` }}
                  />
                </div>
              </>
            ) : (
              <p className="text-[13px] font-bold py-2">
                Vencedores registrados no Hall da Fama. Aguarde a abertura do próximo ciclo!
              </p>
            )}
          </div>

          {/* Premiações Destacadas em Quadros Individuais de Alto Contraste */}
          {activeCycle && (
            <div className="p-5 bg-[#121217] space-y-3">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-breakr-lime shrink-0" />
                <p className="font-sans text-[12px] sm:text-[13px] font-black uppercase tracking-wider text-white">
                  PREMIAÇÕES DA COMPETIÇÃO ATUAL:
                </p>
              </div>

              <div className="space-y-2.5">
                {/* Quadro 1º Lugar — Fundo Verde-Lima Vibrante */}
                <div className="bg-breakr-lime text-black border-2 border-black p-3.5 flex items-center gap-3 shadow-[4px_4px_0px_#000]">
                  <div className="bg-black text-breakr-lime px-3 py-2 text-center shrink-0 min-w-[88px]">
                    <Crown className="w-4 h-4 mx-auto mb-0.5" />
                    <span className="block font-sans font-black text-[12px] tracking-wider leading-none uppercase">
                      1º LUGAR
                    </span>
                  </div>
                  <p className="text-[13px] font-extrabold text-black leading-snug">
                    {activeCycle.prizeFirst}
                  </p>
                </div>

                {/* Quadro 2º Lugar — Fundo Claro Off-White */}
                <div className="bg-breakr-concrete text-black border-2 border-black p-3.5 flex items-center gap-3 shadow-[4px_4px_0px_#000]">
                  <div className="bg-black text-white px-3 py-2.5 text-center shrink-0 min-w-[88px]">
                    <span className="block font-sans font-black text-[12px] tracking-wider leading-none uppercase">
                      2º LUGAR
                    </span>
                  </div>
                  <p className="text-[13px] font-bold text-black leading-snug">
                    {activeCycle.prizeSecond}
                  </p>
                </div>

                {/* Quadro 3º Lugar — Borda e Selo Dourado/Âmbar Vibrante */}
                <div className="bg-[#1C1C24] text-white border-2 border-amber-400 p-3.5 flex items-center gap-3 shadow-[4px_4px_0px_#000]">
                  <div className="bg-amber-400 text-black px-3 py-2.5 text-center shrink-0 min-w-[88px]">
                    <span className="block font-sans font-black text-[12px] tracking-wider leading-none uppercase">
                      3º LUGAR
                    </span>
                  </div>
                  <p className="text-[13px] font-bold text-white leading-snug">
                    {activeCycle.prizeThird}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* AS DUAS ABAS LADO A LADO */}
      <section>
        <div className="mb-6">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-breakr-lime">
            DUAS COMPETIÇÕES SIMULTÂNEAS
          </span>
          <h2 className="font-display text-[28px] md:text-[38px] uppercase leading-tight mt-1">
            ESCOLHA SUA ABA PARA VOTAR OU PUBLICAR
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Aba 01: Não Poste, Quebre */}
          <div className="bg-breakr-card border-2 border-white/15 hover:border-breakr-lime transition flex flex-col justify-between">
            <div>
              <div className="p-5 border-b border-white/10 flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block bg-breakr-lime text-black text-[10px] font-black px-2 py-0.5 uppercase tracking-wider">
                    ABA 01 • AÇÃO & ATITUDE
                  </span>
                  <h3 className="font-display text-[28px] uppercase leading-none mt-2">
                    NÃO POSTE, QUEBRE
                  </h3>
                  <div className="mt-2.5 space-y-1.5 leading-relaxed">
                    <p>
                      <span className="bg-breakr-lime text-black px-2 py-0.5 text-[12px] font-extrabold inline-block">
                        Galeria de quem vive o espírito Break Rules.
                      </span>
                    </p>
                    <p className="text-[12px] text-white/85 font-medium">
                      Poste sua manobra, esporte radical ou atitude.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setView("quebre")}
                  className="bg-white text-black hover:bg-breakr-lime px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wider shrink-0 transition"
                >
                  ABRIR →
                </button>
              </div>

              {quebrePosts[0] && (
                <div
                  onClick={() => setSelectedPostId(quebrePosts[0].id)}
                  className="relative aspect-[16/10] bg-black overflow-hidden cursor-pointer group"
                >
                  <img
                    src={quebrePosts[0].imageUrl}
                    alt={quebrePosts[0].caption}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                  <div className="absolute top-3 left-3 bg-breakr-lime text-black px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" /> LÍDER DO MOMENTO • {quebrePosts[0].likes} VOTOS
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="font-bold text-[14px]">
                      @{quebrePosts[0].username}
                    </span>
                    <span className="text-[11px] underline text-white/85">
                      Ver foto
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1 p-2 bg-black border-t border-white/10">
              {quebrePosts.slice(1, 4).map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPostId(p.id)}
                  className="aspect-square overflow-hidden relative group bg-breakr-card"
                >
                  <img
                    src={p.imageUrl}
                    alt={p.username}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  <span className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 text-[10px] font-bold inline-flex items-center gap-1">
                    <Heart className="w-2.5 h-2.5 fill-breakr-lime text-breakr-lime" />
                    {p.likes}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Aba 02: Sua Arte na Breakr */}
          <div className="bg-breakr-card border-2 border-white/15 hover:border-breakr-red transition flex flex-col justify-between">
            <div>
              <div className="p-5 border-b border-white/10 flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block bg-breakr-red text-white text-[10px] font-black px-2 py-0.5 uppercase tracking-wider">
                    ABA 02 • ARTE AUTORAL
                  </span>
                  <h3 className="font-display text-[28px] uppercase leading-none mt-2">
                    SUA ARTE NA BREAKR
                  </h3>
                  <div className="mt-2.5 space-y-1.5 leading-relaxed">
                    <p>
                      <span className="bg-breakr-red text-white px-2 py-0.5 text-[12px] font-extrabold inline-block">
                        Sua arte estampada no próximo lançamento!
                      </span>
                    </p>
                    <p className="text-[12px] text-white/85 font-medium">
                      Envie ilustrações, grafites ou tipografias autorais.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setView("arte")}
                  className="bg-white text-black hover:bg-breakr-red hover:text-white px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wider shrink-0 transition"
                >
                  ABRIR →
                </button>
              </div>

              {artePosts[0] && (
                <div
                  onClick={() => setSelectedPostId(artePosts[0].id)}
                  className="relative aspect-[16/10] bg-black overflow-hidden cursor-pointer group"
                >
                  <img
                    src={artePosts[0].imageUrl}
                    alt={artePosts[0].caption}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                  <div className="absolute top-3 left-3 bg-breakr-red text-white px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" /> LÍDER DO MOMENTO • {artePosts[0].likes} VOTOS
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="font-bold text-[14px]">
                      @{artePosts[0].username}
                    </span>
                    <span className="text-[11px] underline text-white/85">
                      Ver arte
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1 p-2 bg-black border-t border-white/10">
              {artePosts.slice(1, 4).map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPostId(p.id)}
                  className="aspect-square overflow-hidden relative group bg-breakr-card"
                >
                  <img
                    src={p.imageUrl}
                    alt={p.username}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  <span className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 text-[10px] font-bold inline-flex items-center gap-1">
                    <Heart className="w-2.5 h-2.5 fill-breakr-red text-breakr-red" />
                    {p.likes}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BLOCO DE CONFIANÇA CLARO: COMO PARTICIPAR + LOJA OFICIAL */}
      <section className="bg-breakr-concrete text-black border-2 border-white p-6 md:p-10">
        <div className="grid lg:grid-cols-[1fr_auto] gap-6 items-end mb-7">
          <div>
            <span className="inline-block bg-black text-breakr-lime px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.2em]">
              GRÁTIS, DIVERTIDO E OFICIAL
            </span>
            <h2 className="font-display text-[28px] md:text-[40px] uppercase leading-tight mt-2">
              COMO FUNCIONA A COMUNIDADE BREAKR
            </h2>
          </div>

          <button
            onClick={() => openOfficialStore("home_vitrine")}
            className="bg-black text-white hover:bg-breakr-lime hover:text-black border-2 border-black px-5 py-3.5 text-[12px] font-extrabold uppercase tracking-wider inline-flex items-center gap-2 transition self-start"
          >
            <span>VER COLEÇÃO NA LOJA OFICIAL</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          <div className="bg-white border-2 border-black p-5">
            <span className="font-display text-[24px] leading-none text-black">
              01 // CRIE SEU @
            </span>
            <p className="mt-2 text-[13px] text-black/80 leading-relaxed font-medium">
              Cadastro rápido apenas com e-mail e seu @username exclusivo para
              votar nos seus favoritos ou participar da disputa.
            </p>
          </div>

          <div className="bg-white border-2 border-black p-5">
            <span className="font-display text-[24px] leading-none text-black">
              02 // PUBLIQUE & COMPARTILHE
            </span>
            <p className="mt-2 text-[13px] text-black/80 leading-relaxed font-medium">
              Envie 1 participação em cada aba por ciclo e convide a galera pelo
              seu link direto ou pesquisando seu @.
            </p>
          </div>

          <div className="bg-white border-2 border-black p-5">
            <span className="font-display text-[24px] leading-none text-black">
              03 // SUBA NO PÓDIO
            </span>
            <p className="mt-2 text-[13px] text-black/80 leading-relaxed font-medium">
              Ao fim do ciclo, os 3 primeiros de cada ranking recebem prêmios,
              entram no Hall da Fama e podem ver sua arte virar estampa, além de
              aparecerem nas redes da Breakr.
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-black/15 flex flex-wrap items-center justify-between gap-4 text-[12px] font-bold">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            <span>
              Compra 100% segura na loja oficial Breakr na Nuvemshop.
            </span>
          </div>
          <button
            onClick={() => setView("hall")}
            className="underline inline-flex items-center gap-1 hover:opacity-75"
          >
            <Award className="w-4 h-4" /> Ver Hall da Fama dos ciclos passados →
          </button>
        </div>
      </section>

      {/* PRÉVIA COMPACTA DOS 1º COLOCADOS DO ÚLTIMO CICLO */}
      {top1Winners.length > 0 && (
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-400">
                HISTÓRICO DE VENCEDORES
              </span>
              <h2 className="font-display text-[26px] md:text-[34px] uppercase leading-tight mt-1">
                1º LUGARES DO ÚLTIMO CICLO ENCERRADO
              </h2>
            </div>
            <button
              onClick={() => setView("hall")}
              className="border border-amber-400/50 text-amber-300 hover:bg-amber-400 hover:text-black px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition"
            >
              VER TODOS OS 6 CAMPEÕES NO HALL →
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {top1Winners.map((item) => (
              <div
                key={item.id}
                className="bg-breakr-card border border-white/15 overflow-hidden grid sm:grid-cols-[200px_1fr]"
              >
                <div className="aspect-[16/10] sm:aspect-auto bg-black relative overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.caption}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 bg-amber-400 text-black px-2 py-0.5 text-[10px] font-black uppercase">
                    1º LUGAR • {item.universe === "quebre" ? "QUEBRE" : "ARTE"}
                  </span>
                </div>
                <div className="p-4 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center justify-between text-[13px]">
                      <strong className="text-white">@{item.username}</strong>
                      <span className="text-amber-300 font-bold text-[12px]">
                        {item.finalLikes} votos
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12px] text-white/75 line-clamp-2">
                      {item.caption}
                    </p>
                  </div>
                  <div className="text-[11px] text-breakr-lime font-semibold">
                    {item.prizeAwarded}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
