"use client";

import React, { useMemo } from "react";
import { Award, Crown, ExternalLink, Flame, Maximize2, Palette } from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";
import { HallOfFameEntry } from "@/types/database";

function WinnersRow({
  title,
  accent,
  icon,
  winners,
  onOpenProfile,
  onOpenStore,
  onExpandImage,
}: {
  title: string;
  accent: "lime" | "red";
  icon: React.ReactNode;
  winners: HallOfFameEntry[];
  onOpenProfile: (u: string) => void;
  onOpenStore: (url: string) => void;
  onExpandImage: (w: HallOfFameEntry) => void;
}) {
  if (winners.length === 0) return null;

  return (
    <div className="space-y-3.5">
      <div className="flex items-center gap-2">
        <span
          className={`px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] inline-flex items-center gap-1.5 ${
            accent === "lime"
              ? "bg-breakr-lime text-black"
              : "bg-breakr-red text-white"
          }`}
        >
          {icon}
          <span>{title}</span>
        </span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {winners
          .sort((a, b) => a.rank - b.rank)
          .map((winner) => (
            <div
              key={winner.id}
              className={`bg-[#0E0E12] border overflow-hidden flex flex-col justify-between ${
                winner.rank === 1
                  ? accent === "lime"
                    ? "border-breakr-lime"
                    : "border-breakr-red"
                  : "border-white/15"
              }`}
            >
              <div>
                <div
                  onClick={() => onExpandImage(winner)}
                  className="aspect-[16/10] bg-black relative overflow-hidden cursor-zoom-in group"
                >
                  <img
                    src={winner.imageUrl}
                    alt={winner.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onExpandImage(winner);
                    }}
                    className="absolute top-2.5 right-2.5 bg-black/80 hover:bg-breakr-lime hover:text-black border border-white/25 text-white w-8 h-8 grid place-items-center transition"
                    title="Expandir imagem em tela cheia"
                    aria-label="Expandir imagem em tela cheia"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <span
                    className={`absolute top-2.5 left-2.5 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 ${
                      winner.rank === 1
                        ? "bg-amber-400 text-black"
                        : "bg-black/85 text-white border border-white/25"
                    }`}
                  >
                    {winner.rank === 1 && <Crown className="w-3 h-3" />}
                    <span>{winner.rank}º LUGAR</span>
                  </span>
                </div>

                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => onOpenProfile(winner.username)}
                      className="flex items-center gap-2 hover:text-breakr-lime transition min-w-0"
                    >
                      <img
                        src={winner.userAvatar}
                        alt={winner.username}
                        className="w-7 h-7 rounded-full object-cover border border-white/25 shrink-0"
                      />
                      <strong className="text-[13px] truncate">
                        @{winner.username}
                      </strong>
                    </button>
                    <span className="bg-white/5 border border-white/15 px-2 py-0.5 text-[11px] font-extrabold text-amber-300 shrink-0">
                      {winner.finalLikes} votos
                    </span>
                  </div>

                  <p className="text-[12px] text-white/80 leading-relaxed line-clamp-2">
                    {winner.caption}
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-black/70 border-t border-white/10 space-y-2">
                <div className="text-[11px] text-white/80">
                  <strong className="text-amber-300 uppercase">Benefício:</strong>{" "}
                  {winner.prizeAwarded}
                </div>

                {winner.storeProductUrl && (
                  <button
                    onClick={() => onOpenStore(winner.storeProductUrl!)}
                    className="w-full bg-breakr-lime text-black hover:bg-white py-2 text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
                  >
                    <span>VER CAMISETA NA LOJA OFICIAL</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default function HallOfFameView() {
  const { hallOfFame, openProfile, openOfficialStore, openImageZoom } =
    useBreakr();

  const groupedByCycle = useMemo(() => {
    const map = new Map<
      number,
      { title: string; closedAt: string; items: HallOfFameEntry[] }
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
      {/* Cabeçalho Integrado ao Layout */}
      <div className="bg-breakr-card border-2 border-amber-400/70 p-6 md:p-9 relative overflow-hidden">
        <div className="inline-flex items-center gap-1.5 bg-amber-400 text-black px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em]">
          <Award className="w-3.5 h-3.5" /> HISTÓRICO OFICIAL DE VENCEDORES
        </div>

        <h1 className="font-display text-[42px] sm:text-[54px] md:text-[64px] uppercase leading-[0.9] mt-3 text-white">
          HALL DA FAMA <span className="text-amber-400">BREAKR</span>
        </h1>

        <p className="mt-3 text-[14px] md:text-[16px] text-white/85 max-w-[60ch] leading-relaxed">
          Aqui estão os membros que dominaram a votação da comunidade,
          garantiram seus benefícios e inspiraram novas estampas oficiais da
          marca.
        </p>
      </div>

      {groupedByCycle.length === 0 ? (
        <div className="bg-breakr-card border border-white/15 p-12 text-center">
          <p className="font-bold text-[15px]">
            O Ciclo Inaugural está em andamento! Os 6 primeiros campeões (Top 3
            de cada aba) entrarão aqui assim que o ciclo encerrar.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {groupedByCycle.map(([cycleNum, group]) => {
            const quebreWinners = group.items.filter(
              (i) => i.universe === "quebre"
            );
            const arteWinners = group.items.filter(
              (i) => i.universe === "arte"
            );

            return (
              <section
                key={cycleNum}
                className="bg-breakr-card border border-white/15 p-5 md:p-7 space-y-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="bg-amber-400 text-black font-sans font-black text-[12px] tracking-wider px-3 py-1 uppercase">
                      CICLO #{String(cycleNum).padStart(2, "0")}
                    </span>
                    <h2 className="font-sans font-black text-[20px] md:text-[24px] uppercase tracking-tight">
                      {group.title}
                    </h2>
                  </div>
                  <span className="text-[11px] text-white/60 font-bold uppercase tracking-wider">
                    Encerrado em {group.closedAt} • {group.items.length} premiados
                  </span>
                </div>

                <WinnersRow
                  title="01. Não Poste, Quebre — Top 3"
                  accent="lime"
                  icon={<Flame className="w-3.5 h-3.5" />}
                  winners={quebreWinners}
                  onOpenProfile={openProfile}
                  onOpenStore={(url) =>
                    openOfficialStore("hall_produto_oficial", url)
                  }
                  onExpandImage={(w) =>
                    openImageZoom({
                      url: w.imageUrl,
                      username: w.username,
                      caption: w.caption,
                    })
                  }
                />

                <WinnersRow
                  title="02. Sua Arte na Breakr — Top 3"
                  accent="red"
                  icon={<Palette className="w-3.5 h-3.5" />}
                  winners={arteWinners}
                  onOpenProfile={openProfile}
                  onOpenStore={(url) =>
                    openOfficialStore("hall_estampa_oficial", url)
                  }
                  onExpandImage={(w) =>
                    openImageZoom({
                      url: w.imageUrl,
                      username: w.username,
                      caption: w.caption,
                    })
                  }
                />
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
