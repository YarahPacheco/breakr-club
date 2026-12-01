"use client";

import React, { useMemo } from "react";
import { Award, Crown, ExternalLink, Flame, Palette } from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";

export default function HallOfFameView() {
  const { hallOfFame, openProfile, openOfficialStore } = useBreakr();

  // Agrupa os vencedores por número do ciclo (decrescente)
  const groupedByCycle = useMemo(() => {
    const map = new Map<
      number,
      { title: string; closedAt: string; items: typeof hallOfFame }
    >();
    hallOfFame.forEach((entry) => {
      const existing = map.get(entry.cycleNumber);
      if (existing) {
        existing.items.push(entry);
      } else {
        map.set(entry.cycleNumber, {
          title: entry.cycleTitle,
          closedAt: entry.closedAt,
          items: [entry],
        });
      }
    });
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [hallOfFame]);

  return (
    <div className="pt-6 md:pt-10 space-y-10">
      <div className="bg-breakr-concrete text-black border-2 border-black p-6 md:p-10 shadow-[6px_6px_0px_#FBBF24]">
        <div className="inline-flex items-center gap-1.5 bg-black text-amber-300 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.22em]">
          <Award className="w-3.5 h-3.5" /> HISTÓRICO OFICIAL • TAPETE VERMELHO BREAKR
        </div>
        <h1 className="font-display text-[40px] md:text-[60px] uppercase leading-[0.9] mt-3">
          HALL DA FAMA BREAKR
        </h1>
        <p className="mt-3 text-[14px] md:text-[16px] text-black/75 max-w-[62ch] font-medium leading-relaxed">
          Registro permanente dos vencedores de cada temporada encerrada. Aqui
          estão os membros que dominaram a votação da comunidade, garantiram
          seus benefícios e inspiraram novas estampas oficiais da marca.
        </p>
      </div>

      {groupedByCycle.length === 0 ? (
        <div className="bg-breakr-card border border-white/15 p-12 text-center">
          <p className="font-bold text-[16px]">
            O Ciclo Inaugural está acontecendo agora! Os primeiros campeões
            serão imortalizados aqui assim que o ciclo encerrar.
          </p>
        </div>
      ) : (
        <div className="space-y-12">
          {groupedByCycle.map(([cycleNum, group]) => (
            <section key={cycleNum} className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div className="flex items-center gap-3">
                  <span className="bg-amber-400 text-black font-display text-[20px] px-3 py-0.5">
                    CICLO #{String(cycleNum).padStart(2, "0")}
                  </span>
                  <h2 className="font-display text-[26px] md:text-[32px] uppercase">
                    {group.title}
                  </h2>
                </div>
                <span className="text-[12px] text-white/55 font-bold uppercase tracking-wider">
                  Encerrado em {group.closedAt}
                </span>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {group.items
                  .sort((a, b) => a.rank - b.rank)
                  .map((winner) => (
                    <div
                      key={winner.id}
                      className="bg-breakr-card border-2 border-white/15 overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-[16/11] bg-black relative overflow-hidden">
                          <img
                            src={winner.imageUrl}
                            alt={winner.caption}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <span className="bg-amber-400 text-black px-2.5 py-1 text-[11px] font-black uppercase tracking-widest inline-flex items-center gap-1">
                              <Crown className="w-3.5 h-3.5" /> {winner.rank}º LUGAR
                            </span>
                            <span
                              className={`px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1 ${
                                winner.universe === "quebre"
                                  ? "bg-breakr-lime text-black"
                                  : "bg-breakr-red text-white"
                              }`}
                            >
                              {winner.universe === "quebre" ? (
                                <>
                                  <Flame className="w-3 h-3" /> Quebre
                                </>
                              ) : (
                                <>
                                  <Palette className="w-3 h-3" /> Arte
                                </>
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="p-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <button
                              onClick={() => openProfile(winner.username)}
                              className="flex items-center gap-2 hover:text-breakr-lime transition"
                            >
                              <img
                                src={winner.userAvatar}
                                alt={winner.username}
                                className="w-8 h-8 rounded-full object-cover border border-white/25"
                              />
                              <strong className="text-[14px]">
                                @{winner.username}
                              </strong>
                            </button>
                            <span className="bg-black border border-white/15 px-2.5 py-1 text-[12px] font-extrabold text-amber-300">
                              {winner.finalLikes} votos finais
                            </span>
                          </div>

                          <p className="text-[13px] text-white/80 leading-relaxed">
                            {winner.caption}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 bg-black/70 border-t border-white/10 space-y-2.5">
                        <div className="text-[11px] text-white/75">
                          <strong className="text-amber-300 uppercase">
                            Premiação conquistada:
                          </strong>{" "}
                          {winner.prizeAwarded}
                        </div>

                        {winner.storeProductUrl && (
                          <button
                            onClick={() =>
                              openOfficialStore(
                                "hall_estampa_oficial",
                                winner.storeProductUrl
                              )
                            }
                            className="w-full bg-breakr-concrete text-black hover:bg-breakr-lime py-2.5 text-[11px] font-extrabold uppercase tracking-widest flex items-center justify-center gap-1.5 transition"
                          >
                            <span>VER PEÇA NA LOJA OFICIAL</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
