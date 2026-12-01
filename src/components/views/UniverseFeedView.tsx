"use client";

import React, { useMemo, useState } from "react";
import {
  Clock,
  Crown,
  Flame,
  Heart,
  Palette,
  Plus,
  Search,
  Share2,
} from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";
import { useCycleCountdown } from "@/components/Header";
import { Universe } from "@/types/database";

export default function UniverseFeedView({ universe }: { universe: Universe }) {
  const {
    activeCycle,
    posts,
    currentUser,
    toggleLike,
    openCreateModal,
    openProfile,
    setSelectedPostId,
    notify,
  } = useBreakr();

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"likes" | "recent">("likes");
  const countdown = useCycleCountdown(activeCycle?.endsAt);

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
    if (sortBy === "likes") {
      return [...list].sort((a, b) => b.likes - a.likes);
    }
    return list;
  }, [approvedUniversePosts, searchQuery, sortBy]);

  return (
    <div className="pt-6 md:pt-10 space-y-10">
      {/* Cabeçalho da Aba */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.22em] ${
              isQuebre
                ? "bg-breakr-lime text-black"
                : "bg-breakr-red text-white"
            }`}
          >
            {isQuebre ? (
              <>
                <Flame className="w-3.5 h-3.5" /> COMPETIÇÃO 01 • LIFESTYLE RADICAL
              </>
            ) : (
              <>
                <Palette className="w-3.5 h-3.5" /> COMPETIÇÃO 02 • ESTAMPA AUTORAL
              </>
            )}
          </div>

          <h1 className="font-display text-[42px] md:text-[64px] uppercase leading-[0.9] mt-3">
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

          <p className="mt-3 text-[14px] md:text-[16px] text-white/75 max-w-[58ch] leading-relaxed">
            {isQuebre
              ? "Galeria de quem vive o espírito Break Rules. Poste sua manobra, esporte radical ou atitude urbana. Quem somar mais votos no ciclo leva descontos e vouchers na loja."
              : "Sua arte estampada no próximo drop oficial! Envie ilustrações, grafites ou tipografias autorais. As mais votadas ganham prêmios e podem virar camiseta oficial Breakr."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeCycle && (
            <div className="bg-breakr-concrete text-black px-4 py-3 border border-black flex items-center gap-2.5 text-[12px] font-extrabold uppercase tracking-wider">
              <Clock className="w-4 h-4" />
              <span>
                 Restam {countdown.d}d {String(countdown.h).padStart(2, "0")}h{" "}
                {String(countdown.m).padStart(2, "0")}m
              </span>
            </div>
          )}

          <button
            onClick={() => openCreateModal(universe)}
            className={`px-6 py-3.5 text-[12px] font-extrabold uppercase tracking-widest flex items-center gap-2 transition ${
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

      {/* PÓDIO TOP 3 AO VIVO */}
      <section className="bg-breakr-card border-2 border-white/15 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Crown
              className={`w-5 h-5 ${
                isQuebre ? "text-breakr-lime" : "text-breakr-red"
              }`}
            />
            <h2 className="font-display text-[22px] md:text-[26px] uppercase tracking-wide">
              RANKING AO VIVO // TOP 3 DO MOMENTO
            </h2>
          </div>
          {activeCycle && (
            <span className="text-[11px] font-bold uppercase tracking-widest text-white/60">
              {activeCycle.title} • 1º Lugar: {activeCycle.prizeFirst}
            </span>
          )}
        </div>

        {top3.length === 0 ? (
          <div className="border border-dashed border-white/20 p-10 text-center text-white/50 text-[13px]">
            Ainda não há publicações aprovadas neste ciclo. Seja o primeiro a estrear o pódio!
          </div>
        ) : (
          <div className="grid md:grid-cols-[1.35fr_0.95fr_0.95fr] gap-4">
            {top3.map((item, idx) => {
              const isFirst = idx === 0;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedPostId(item.id)}
                  className={`group relative overflow-hidden bg-black cursor-pointer border-2 transition ${
                    isFirst
                      ? isQuebre
                        ? "border-breakr-lime"
                        : "border-breakr-red"
                      : "border-white/15 hover:border-white/40"
                  }`}
                >
                  <div className="aspect-[16/10] overflow-hidden relative">
                    <img
                      src={item.imageUrl}
                      alt={item.caption}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />

                    <div
                      className={`absolute top-3 left-3 px-3 py-1 text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5 ${
                        isFirst
                          ? isQuebre
                            ? "bg-breakr-lime text-black"
                            : "bg-breakr-red text-white"
                          : "bg-breakr-concrete text-black"
                      }`}
                    >
                      {isFirst && <Crown className="w-3.5 h-3.5" />}
                      <span>#{idx + 1} LUGAR</span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={item.userAvatar}
                          alt={item.username}
                          className="w-8 h-8 rounded-full object-cover border border-white/30"
                        />
                        <div className="truncate">
                          <div className="font-extrabold text-[13px] truncate">
                            @{item.username}
                          </div>
                          <div className="text-[11px] text-white/65 truncate">
                            {item.caption}
                          </div>
                        </div>
                      </div>

                      <div className="bg-black/80 border border-white/20 px-2.5 py-1 text-right shrink-0">
                        <span className="font-display text-[22px] leading-none block">
                          {item.likes}
                        </span>
                        <span className="text-[9px] uppercase tracking-widest text-white/60">
                          VOTOS
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* BARRA DE PESQUISA POR @ E ORDENAÇÃO */}
      <section className="space-y-5">
        <div className="bg-breakr-concrete text-black p-4 border-2 border-black flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-[440px]">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-black/50" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar participante por @username ou palavra..."
              className="w-full bg-white border-2 border-black pl-10 pr-4 py-2.5 text-[13px] font-semibold placeholder:text-black/45 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-black/60">
              Ordenar:
            </span>
            <button
              onClick={() => setSortBy("likes")}
              className={`px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider border border-black transition ${
                sortBy === "likes"
                  ? "bg-black text-white"
                  : "bg-white text-black hover:bg-black/10"
              }`}
            >
              Mais Votados
            </button>
            <button
              onClick={() => setSortBy("recent")}
              className={`px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider border border-black transition ${
                sortBy === "recent"
                  ? "bg-black text-white"
                  : "bg-white text-black hover:bg-black/10"
              }`}
            >
              Recentes
            </button>
          </div>
        </div>

        {/* GALERIA DE PUBLICAÇÕES */}
        {filteredFeed.length === 0 ? (
          <div className="bg-breakr-card border border-white/15 p-12 text-center">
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
          <div className="masonry-grid">
            {filteredFeed.map((post) => {
              const liked = currentUser
                ? post.likedByUserIds.includes(currentUser.id)
                : false;

              return (
                <article
                  key={post.id}
                  className="masonry-item bg-breakr-card border border-white/15 hover:border-white/35 transition overflow-hidden"
                >
                  <div
                    onClick={() => setSelectedPostId(post.id)}
                    className="cursor-pointer overflow-hidden bg-black relative group"
                  >
                    <img
                      src={post.imageUrl}
                      alt={post.caption || `Post de @${post.username}`}
                      className="w-full h-auto object-cover group-hover:scale-[1.02] transition duration-500"
                    />
                  </div>

                  <div className="p-4 space-y-3">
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
                          <span className="font-extrabold text-[13px] group-hover:text-breakr-lime transition block truncate">
                            @{post.username}
                          </span>
                          <span className="text-[10px] text-white/45 block">
                            {post.createdAt}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            const url = `${window.location.origin}${window.location.pathname}?post=${post.id}`;
                            navigator.clipboard?.writeText(url);
                            notify(`Link de @${post.username} copiado!`);
                          }}
                          className="w-8 h-8 grid place-items-center border border-white/15 text-white/65 hover:text-white hover:border-white/40 transition"
                          title="Copiar link direto para compartilhar"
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
                      <p className="text-[13px] text-white/75 leading-snug line-clamp-3">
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
