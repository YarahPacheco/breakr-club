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

  const countdown = useCycleCountdown(activeCycle?.endsAt);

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

  return (
    <div className="space-y-14 md:space-y-20">
      {/* HERO: Equilíbrio Escuro Streetwear + Bloco Off-White Editorial */}
      <section className="pt-6 md:pt-12 grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-stretch">
        <div className="flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3 py-1 text-[11px] font-extrabold tracking-[0.2em] uppercase text-breakr-lime mb-5">
              <Sparkles className="w-3.5 h-3.5" /> COMUNIDADE OFICIAL BREAKR
            </div>

            <h1 className="font-display text-[48px] sm:text-[68px] xl:text-[84px] leading-[0.88] uppercase tracking-[-0.01em] text-white">
              ATITUDE REAL.
              <br />
              ARTE AUTORAL.
              <br />
              <span className="text-breakr-lime">BREAK RULES.</span>
            </h1>

            <p className="mt-5 text-[15px] md:text-[17px] text-white/75 max-w-[54ch] leading-relaxed">
              O ponto de encontro de quem veste <strong className="text-white">Breakr</strong>.
              Publique fotos vivendo no limite ou envie sua arte para estampar
              nosso próximo drop oversized. Os mais votados de cada ciclo levam
              cupons, vouchers e peças oficiais.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => setView("quebre")}
              className="bg-breakr-lime text-black hover:bg-white transition-colors px-6 py-4 text-[13px] font-extrabold uppercase tracking-widest flex items-center gap-2"
            >
              <Flame className="w-4 h-4" />
              <span>01. NÃO POSTE, QUEBRE</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setView("arte")}
              className="bg-breakr-red text-white hover:bg-white hover:text-black transition-colors px-6 py-4 text-[13px] font-extrabold uppercase tracking-widest flex items-center gap-2"
            >
              <Palette className="w-4 h-4" />
              <span>02. SUA ARTE NA BREAKR</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => openCreateModal("quebre")}
              className="border-2 border-white/30 hover:border-breakr-lime hover:text-breakr-lime px-5 py-4 text-[13px] font-extrabold uppercase tracking-widest flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" />
              <span>PARTICIPAR AGORA</span>
            </button>
          </div>
        </div>

        {/* Card Claro (Off-White) do Ciclo e Premiação — Ilumina a interface e gera confiança */}
        <div className="bg-breakr-concrete text-black border-2 border-black shadow-[6px_6px_0px_#D2FF00] p-6 md:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 border-b-2 border-black/15 pb-3">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.2em]">
                {activeCycle ? activeCycle.title : "TEMPORADA ENCERRADA"}
              </span>
              {activeCycle && (
                <span className="inline-flex items-center gap-1.5 bg-black text-breakr-lime px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest">
                  <span className="w-2 h-2 rounded-full bg-breakr-lime animate-pulse" />
                  AO VIVO
                </span>
              )}
            </div>

            {activeCycle ? (
              <>
                <p className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.2em] text-black/60">
                  RANKING TRAVA EM:
                </p>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {[
                    { v: countdown.d, l: "DIAS" },
                    { v: countdown.h, l: "HORAS" },
                    { v: countdown.m, l: "MIN" },
                    { v: countdown.s, l: "SEG" },
                  ].map((item) => (
                    <div
                      key={item.l}
                      className="bg-black text-white p-3 text-center"
                    >
                      <div className="font-display text-[28px] md:text-[32px] leading-none">
                        {String(item.v).padStart(2, "0")}
                      </div>
                      <div className="text-[9px] font-bold tracking-widest text-white/60 mt-1">
                        {item.l}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 space-y-2.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-black/70">
                    PREMIAÇÃO TOP 3 DO CICLO:
                  </p>
                  <div className="bg-white border border-black/15 p-3 text-[12px] space-y-2">
                    <div className="flex items-start gap-2">
                      <span className="bg-breakr-lime text-black font-black px-1.5 py-0.5 text-[10px]">
                        1º
                      </span>
                      <span className="font-bold">{activeCycle.prizeFirst}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="bg-black text-white font-black px-1.5 py-0.5 text-[10px]">
                        2º
                      </span>
                      <span className="font-semibold text-black/85">
                        {activeCycle.prizeSecond}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="bg-black/15 text-black font-black px-1.5 py-0.5 text-[10px]">
                        3º
                      </span>
                      <span className="font-medium text-black/80">
                        {activeCycle.prizeThird}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-8 text-center">
                <p className="font-bold text-[15px]">
                  O ciclo atual foi encerrado e os vencedores já estão no Hall da Fama!
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-black/15 flex items-center justify-between text-[11px] font-bold text-black/70">
            <span>• Cadastro gratuito em 10s</span>
            <span>• 1 curtida = 1 voto real</span>
          </div>
        </div>
      </section>

      {/* AS DUAS ABAS LADO A LADO */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-breakr-lime">
              DUAS ARENAS SIMULTÂNEAS
            </span>
            <h2 className="font-display text-[32px] md:text-[44px] uppercase leading-none mt-1">
              ESCOLHA ONDE COMPETIR OU VOTAR
            </h2>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Card Arena 01 */}
          <div className="bg-breakr-card border-2 border-white/15 hover:border-breakr-lime transition flex flex-col justify-between">
            <div>
              <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
                <div>
                  <span className="inline-block bg-breakr-lime text-black text-[10px] font-black px-2 py-0.5 uppercase tracking-widest">
                    ABA 01 • LIFESTYLE & AÇÃO
                  </span>
                  <h3 className="font-display text-[28px] uppercase leading-none mt-2">
                    NÃO POSTE, QUEBRE
                  </h3>
                  <p className="text-[12px] text-white/65 mt-1">
                    Manobras, esporte radical, rua e atitude Break Rules.
                  </p>
                </div>
                <button
                  onClick={() => setView("quebre")}
                  className="bg-white text-black hover:bg-breakr-lime px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-wider shrink-0 transition"
                >
                  ABRIR ABA →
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
                  <div className="absolute top-3 left-3 bg-breakr-lime text-black px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" /> LÍDER ATUAL • {quebrePosts[0].likes} VOTOS
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="font-bold text-[14px]">
                      @{quebrePosts[0].username}
                    </span>
                    <span className="text-[11px] underline text-white/80">
                      Ver post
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

          {/* Card Arena 02 */}
          <div className="bg-breakr-card border-2 border-white/15 hover:border-breakr-red transition flex flex-col justify-between">
            <div>
              <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
                <div>
                  <span className="inline-block bg-breakr-red text-white text-[10px] font-black px-2 py-0.5 uppercase tracking-widest">
                    ABA 02 • ARTE NO PRÓXIMO DROP
                  </span>
                  <h3 className="font-display text-[28px] uppercase leading-none mt-2">
                    SUA ARTE NA BREAKR
                  </h3>
                  <p className="text-[12px] text-white/65 mt-1">
                    Sua arte estampada em uma camiseta oversized oficial da marca.
                  </p>
                </div>
                <button
                  onClick={() => setView("arte")}
                  className="bg-white text-black hover:bg-breakr-red hover:text-white px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-wider shrink-0 transition"
                >
                  ABRIR ABA →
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
                  <div className="absolute top-3 left-3 bg-breakr-red text-white px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" /> LÍDER ATUAL • {artePosts[0].likes} VOTOS
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="font-bold text-[14px]">
                      @{artePosts[0].username}
                    </span>
                    <span className="text-[11px] underline text-white/80">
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

      {/* FAIXA CLARA EDITORIAL: COMO FUNCIONA + PONTE DE CONFIANÇA COM A LOJA */}
      <section className="bg-breakr-concrete text-black border-2 border-white p-6 md:p-10">
        <div className="grid lg:grid-cols-[1fr_auto] gap-6 items-end mb-8">
          <div>
            <span className="inline-block bg-black text-breakr-lime px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.22em]">
              SIMPLES, TRANSPARENTE E GRATUITO
            </span>
            <h2 className="font-display text-[34px] md:text-[48px] uppercase leading-[0.92] mt-2">
              COMO FUNCIONA A COMUNIDADE BREAKR
            </h2>
          </div>

          <button
            onClick={() => openOfficialStore("home_vitrine")}
            className="bg-black text-white hover:bg-breakr-lime hover:text-black border-2 border-black px-6 py-3.5 text-[12px] font-extrabold uppercase tracking-widest inline-flex items-center gap-2 transition self-start"
          >
            <span>VER CAMISETAS NA LOJA OFICIAL</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          <div className="bg-white border-2 border-black p-5">
            <span className="font-display text-[32px] leading-none text-black">
              01 // CRIE SEU @
            </span>
            <p className="mt-2 text-[13px] text-black/75 leading-relaxed font-medium">
              Sem formulários gigantes: apenas seu e-mail e seu @username único
              para votar nos seus favoritos ou enviar sua participação.
            </p>
          </div>

          <div className="bg-white border-2 border-black p-5">
            <span className="font-display text-[32px] leading-none text-black">
              02 // POSTE & CONVOQUE
            </span>
            <p className="mt-2 text-[13px] text-black/75 leading-relaxed font-medium">
              Publique 1 foto em cada aba por ciclo. Copie o link direto do seu
              post ou perfil e compartilhe para somar curtidas reais.
            </p>
          </div>

          <div className="bg-white border-2 border-black p-5">
            <span className="font-display text-[32px] leading-none text-black">
              03 // GANHE & VISTA
            </span>
            <p className="mt-2 text-[13px] text-black/75 leading-relaxed font-medium">
              Ao fim do cronômetro, o Top 3 é travado no Hall da Fama, recebe
              cupons por e-mail e a arte campeã pode virar estampa oficial Breakr!
            </p>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-black/15 flex flex-wrap items-center justify-between gap-4 text-[12px] font-bold">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            <span>
              Compra 100% segura na loja oficial Nuvemshop da Breakr, com envio
              para todo o Brasil.
            </span>
          </div>
          <button
            onClick={() => setView("hall")}
            className="underline inline-flex items-center gap-1 hover:opacity-75"
          >
            <Award className="w-4 h-4" /> Ver vencedores dos ciclos passados →
          </button>
        </div>
      </section>

      {/* PRÉVIA DO HALL DA FAMA (PROVA SOCIAL) */}
      {hallOfFame.length > 0 && (
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-amber-400">
                PROVA SOCIAL • TAPETE VERMELHO BREAKR
              </span>
              <h2 className="font-display text-[30px] md:text-[40px] uppercase leading-none mt-1">
                ÚLTIMOS CAMPEÕES DA COMUNIDADE
              </h2>
            </div>
            <button
              onClick={() => setView("hall")}
              className="border border-white/25 hover:border-amber-400 hover:text-amber-300 px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-widest transition"
            >
              VER HALL DA FAMA COMPLETO →
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {hallOfFame.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="bg-breakr-card border border-white/15 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] bg-black relative overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.caption}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 bg-amber-400 text-black px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest">
                      {item.rank}º LUGAR • CICLO #{String(item.cycleNumber).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[12px]">
                      <strong className="text-white">@{item.username}</strong>
                      <span className="text-amber-300 font-bold">
                        {item.finalLikes} votos
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12px] text-white/70 line-clamp-2">
                      {item.caption}
                    </p>
                  </div>
                </div>
                <div className="px-4 py-2.5 bg-black/60 border-t border-white/10 text-[11px] text-white/70 font-semibold">
                  Prêmio: {item.prizeAwarded}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
