"use client";

import React, { useMemo, useState } from "react";
import {
  Clock,
  Crown,
  Flame,
  Heart,
  Maximize2,
  Palette,
  Plus,
  Search,
  Share2,
  Trophy,
} from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";
import { useCycleCountdown } from "@/components/Header";
import { Universe } from "@/types/database";

type FeedSortOrder = "newest" | "oldest" | "likes";

export default function UniverseFeedView({ universe }: { universe: Universe }) {
  const {
    activeCycle,
    posts,
    currentUser,
    toggleLike,
    openCreateModal,
    openProfile,
    setSelectedPostId,
    shareContent,
    openImageZoom,
  } = useBreakr();

  const [searchQuery, setSearchQuery] = useState("");
  // Padrão por data: Mais Recentes no topo!
  const [sortBy, setSortBy] = useState<FeedSortOrder>("newest");
  const countdown = useCycleCountdown(
    activeCycle?.endsAt,
    activeCycle?.startsAt
  );

  const isQuebre = universe === "quebre";

  const approvedUniversePosts = useMemo(() => {
    return posts.filter(
      (p) =>
        (!activeCycle || p.cycleId === activeCycle.id) &&
        p.universe === universe &&
        p.status === "approved"
    );
  }, [posts, activeCycle, universe]);

  const top3 = useMemo(() => {
    return [...approvedUniversePosts]
      .sort((a, b) => b.likes - a.likes)
      .slice(0, 3);
  }, [approvedUniversePosts]);

  const filteredFeed = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/^@/, "");
    const list = approvedUniversePosts.filter(
      (p) =>
        !q ||
        p.username.toLowerCase().includes(q) ||
        p.caption.toLowerCase().includes(q)
    );

    return [...list].sort((a, b) => {
      if (sortBy === "newest") return (b.createdAtMs || 0) - (a.createdAtMs || 0);
      if (sortBy === "oldest") return (a.createdAtMs || 0) - (b.createdAtMs || 0);
      return b.likes - a.likes;
    });
  }, [approvedUniversePosts, searchQuery, sortBy]);

  return (
    <div className="pt-6 md:pt-10 space-y-8">
      {/* Cabeçalho da Aba */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] ${
              isQuebre
                ? "bg-breakr-lime text-black"
                : "bg-breakr-red text-white"
            }`}
          >
            {isQuebre ? (
              <>
                <Flame className="w-3.5 h-3.5" /> COMPETIÇÃO 01 • AÇÃO & ATITUDE
              </>
            ) : (
              <>
                <Palette className="w-3.5 h-3.5" /> COMPETIÇÃO 02 • ARTE AUTORAL
              </>
            )}
          </div>

          <h1 className="font-display text-[42px] sm:text-[56px] md:text-[68px] uppercase leading-[0.9] mt-3">
            {isQuebre ? (
              <>
                NÃO POSTE, <span className="text-breakr-lime">QUEBRE.</span>
              </>
            ) : (
              <>
                SUA ARTE NA <span className="text-breakr-red">BREAKR.</span>
              </>
            )}
          </h1>

          <div className="mt-3 max-w-[60ch] space-y-1 text-white/75">
            {isQuebre ? (
              <>
                <p className="text-[15px] md:text-[17px] font-bold">
                  Galeria de quem vive o espírito Break Rules.
                </p>
                <p className="text-[13px] md:text-[15px] font-normal">
                  Poste sua manobra, esporte radical ou atitude.
                </p>
              </>
            ) : (
              <>
                <p className="text-[15px] md:text-[17px] font-bold">
                  Sua arte estampada no próximo lançamento!
                </p>
                <p className="text-[13px] md:text-[15px] font-normal">
                  Envie ilustrações, grafites ou tipografias autorais.
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeCycle && (
            <div
              className={`bg-black border-2 px-3.5 py-2 flex items-center gap-2 ${
                isQuebre ? "border-breakr-lime" : "border-breakr-red"
              }`}
            >
              <Clock
                className={`w-4 h-4 shrink-0 ${
                  isQuebre ? "text-breakr-lime" : "text-breakr-red"
                }`}
              />
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/80">
                RESTAM:
              </span>
              <div className="flex items-center gap-1">
                <span
                  className={`px-2 py-0.5 text-[13px] sm:text-[14px] font-black ${
                    isQuebre
                      ? "bg-breakr-lime text-black"
                      : "bg-breakr-red text-white"
                  }`}
                >
                  {countdown.d}d
                </span>
                <span className="bg-white/15 text-white px-2 py-0.5 text-[13px] sm:text-[14px] font-black">
                  {String(countdown.h).padStart(2, "0")}h
                </span>
                <span className="bg-white/15 text-white px-2 py-0.5 text-[13px] sm:text-[14px] font-black">
                  {String(countdown.m).padStart(2, "0")}m
                </span>
              </div>
            </div>
          )}

          <button
            onClick={() => openCreateModal(universe)}
            className={`px-5 py-2.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-2 transition ${
              isQuebre
                ? "bg-breakr-lime text-black hover:bg-white"
                : "bg-breakr-red text-white hover:bg-white hover:text-black"
            }`}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>
              {isQuebre ? "POSTAR FOTO RADICAL" : "ENVIAR MINHA ARTE"}
            </span>
          </button>
        </div>
      </div>

      {/* PÓDIO COMPACTO E DESTACADO — HORIZONTAL NO PC E NO CELULAR! */}
      <section
        aria-label="Ranking Top 3 ao Vivo"
        className={`rounded-none border-2 overflow-hidden bg-[#131318] ${
          isQuebre
            ? "border-breakr-lime shadow-[0_0_24px_rgba(210,255,0,0.12)]"
            : "border-breakr-red shadow-[0_0_24px_rgba(255,42,42,0.14)]"
        }`}
      >
        {/* Tarja Superior de Destaque do Pódio */}
        <div
          className={`px-3.5 sm:px-5 py-2 flex items-center justify-between gap-2 ${
            isQuebre
              ? "bg-breakr-lime text-black"
              : "bg-breakr-red text-white"
          }`}
        >
          <div className="flex items-center gap-2 font-extrabold text-[11px] sm:text-[12px] uppercase tracking-[0.14em]">
            <Trophy className="w-4 h-4 shrink-0" />
            <span>RANKING AO VIVO • TOP 3 DO MOMENTO</span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-90 hidden sm:inline">
            Toque para ampliar
          </span>
        </div>

        <div className="p-2.5 sm:p-4">
          {top3.length === 0 ? (
            <div className="border border-dashed border-white/20 p-6 text-center text-white/60 text-[12px]">
              Ainda não há publicações aprovadas neste ciclo. Seja o primeiro no pódio!
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:gap-4 items-stretch">
              {top3.map((item, idx) => {
                const isFirst = idx === 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedPostId(item.id)}
                    className={`group text-left flex flex-col justify-between overflow-hidden border transition ${
                      isFirst
                        ? isQuebre
                          ? "bg-black border-breakr-lime ring-1 ring-breakr-lime"
                          : "bg-black border-breakr-red ring-1 ring-breakr-red"
                        : "bg-[#0C0C0F] border-white/15 hover:border-white/40"
                    }`}
                  >
                    {/* Medalha / Posição */}
                    <div
                      className={`px-2 py-1 flex items-center justify-between text-[10px] sm:text-[11px] font-black uppercase tracking-wider ${
                        isFirst
                          ? isQuebre
                            ? "bg-breakr-lime/20 text-breakr-lime"
                            : "bg-breakr-red/25 text-white"
                          : "bg-white/5 text-white/80"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        {isFirst && <Crown className="w-3 h-3 shrink-0" />}
                        <span>{idx + 1}º LUGAR</span>
                      </span>
                      <span className="hidden sm:inline text-[10px] opacity-80">
                        {item.likes} votos
                      </span>
                    </div>

                    {/* Miniatura Horizontalmente Equilibrada */}
                    <div className="aspect-square sm:aspect-[16/10] w-full bg-black overflow-hidden relative">
                      <img
                        src={item.imageUrl}
                        alt={item.username}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    </div>

                    {/* Autor + Votos */}
                    <div className="p-2 sm:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 bg-black">
                      <span className="font-bold text-[11px] sm:text-[13px] text-white truncate">
                        @{item.username}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] sm:text-[12px] font-extrabold shrink-0 ${
                          isFirst
                            ? isQuebre
                              ? "text-breakr-lime"
                              : "text-breakr-red"
                            : "text-white/85"
                        }`}
                      >
                        <Heart className="w-3 h-3 fill-current" />
                        <span>{item.likes}</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* BARRA DE PESQUISA COM A COR DO TEMA + ORDENAÇÃO POR DATA */}
      <section className="space-y-5">
        <div
          className={`bg-breakr-card p-3.5 sm:p-4 border-l-4 border border-white/15 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 ${
            isQuebre ? "border-l-breakr-lime" : "border-l-breakr-red"
          }`}
        >
          <div className="relative flex-1 max-w-[440px]">
            <Search
              className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                isQuebre ? "text-breakr-lime" : "text-breakr-red"
              }`}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar @username ou legenda..."
              className={`w-full bg-black border border-white/20 pl-10 pr-4 py-2.5 text-[13px] text-white placeholder:text-white/45 focus:outline-none ${
                isQuebre
                  ? "focus:border-breakr-lime"
                  : "focus:border-breakr-red"
              }`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/55 mr-1">
              Exibir:
            </span>
            {(
              [
                { id: "newest", label: "Mais Recentes" },
                { id: "oldest", label: "Mais Antigos" },
                { id: "likes", label: "Mais Votados" },
              ] as const
            ).map((opt) => {
              const active = sortBy === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider border transition ${
                    active
                      ? isQuebre
                        ? "bg-breakr-lime border-breakr-lime text-black"
                        : "bg-breakr-red border-breakr-red text-white"
                      : "bg-black border-white/15 text-white/75 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* GALERIA DE PUBLICAÇÕES */}
        {filteredFeed.length === 0 ? (
          <div className="bg-breakr-card border border-white/15 p-10 text-center">
            <p className="font-bold text-[15px]">
              Nenhum post encontrado para &ldquo;{searchQuery}&rdquo;.
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="mt-3 underline text-breakr-lime text-[12px] font-bold uppercase"
              >
                Limpar pesquisa
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
            {filteredFeed.map((post) => {
              const liked = currentUser
                ? post.likedByUserIds.includes(currentUser.id)
                : false;

              return (
                <article
                  key={post.id}
                  className="bg-breakr-card border border-white/15 hover:border-white/35 transition overflow-hidden"
                >
                  <div
                    onClick={() => setSelectedPostId(post.id)}
                    className="cursor-pointer overflow-hidden bg-[#121217] relative group"
                  >
                    <img
                      src={post.imageUrl}
                      alt={post.caption || `Post de @${post.username}`}
                      className="w-full max-h-[540px] object-cover block group-hover:scale-[1.02] transition duration-500"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openImageZoom({
                          url: post.imageUrl,
                          username: post.username,
                          caption: post.caption,
                        });
                      }}
                      className="absolute top-2.5 right-2.5 bg-black/80 hover:bg-breakr-lime hover:text-black border border-white/25 text-white w-8 h-8 grid place-items-center transition"
                      title="Expandir imagem em tela cheia"
                      aria-label="Expandir imagem em tela cheia"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => openProfile(post.username)}
                        className="flex items-center gap-2 min-w-0 group text-left"
                      >
                        <img
                          src={post.userAvatar}
                          alt={post.username}
                          className="w-7 h-7 rounded-full object-cover border border-white/20"
                        />
                        <div className="truncate">
                          <span className="font-bold text-[13px] group-hover:text-breakr-lime transition block truncate">
                            @{post.username}
                          </span>
                          <span className="text-[10px] text-white/50 block">
                            {post.createdAt}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            const url = `${window.location.origin}${window.location.pathname}?post=${post.id}`;
                            shareContent({
                              title: `Vote em @${post.username} na Breakr Club!`,
                              text: `Curta o post de @${post.username} na comunidade oficial da Breakr:`,
                              url,
                            });
                          }}
                          className="w-8 h-8 grid place-items-center border border-white/20 text-white/75 hover:text-black hover:bg-breakr-lime hover:border-breakr-lime transition"
                          title="Compartilhar nos aplicativos"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => toggleLike(post.id)}
                          className={`px-3 py-1.5 border font-extrabold text-[12px] flex items-center gap-1.5 transition ${
                            liked
                              ? isQuebre
                                ? "bg-breakr-lime border-breakr-lime text-black"
                                : "bg-breakr-red border-breakr-red text-white"
                              : "border-white/20 hover:border-breakr-lime text-white"
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              liked ? "fill-current" : ""
                            }`}
                          />
                          <span>{post.likes}</span>
                        </button>
                      </div>
                    </div>

                    {post.caption && (
                      <p className="text-[13px] text-white/80 leading-snug line-clamp-3">
                        {post.caption}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
