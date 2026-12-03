"use client";

import React from "react";
import { Copy, Flag, Heart, Share2, Trash2, X } from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";

export default function PostDetailModal() {
  const {
    selectedPost,
    setSelectedPostId,
    currentUser,
    toggleLike,
    openProfile,
    openContactModal,
    deletePost,
    shareContent,
    notify,
  } = useBreakr();

  if (!selectedPost) return null;

  const isLiked = currentUser
    ? selectedPost.likedByUserIds.includes(currentUser.id)
    : false;

  const canDelete =
    currentUser &&
    (currentUser.id === selectedPost.userId || currentUser.role === "admin");

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}?post=${selectedPost.id}`
      : `https://club.breakrstore.com.br/?post=${selectedPost.id}`;

  const copyShareLink = () => {
    navigator.clipboard?.writeText(shareUrl);
    notify("Link copiado! Compartilhe nos Stories ou WhatsApp para receber votos.");
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-[1000px] bg-breakr-card border-2 border-white/20 text-white grid lg:grid-cols-[1.3fr_0.7fr] overflow-hidden">
        <button
          onClick={() => setSelectedPostId(null)}
          className="absolute top-3 right-3 z-10 w-9 h-9 grid place-items-center bg-black/80 border border-white/25 hover:bg-breakr-lime hover:text-black transition"
          aria-label="Fechar visualização"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Imagem Ampliada */}
        <div className="bg-black flex items-center justify-center min-h-[300px] max-h-[78vh] p-2 overflow-hidden">
          <img
            src={selectedPost.imageUrl}
            alt={selectedPost.caption || `Publicação de @${selectedPost.username}`}
            className="max-w-full max-h-[74vh] w-auto h-auto object-contain block"
          />
        </div>

        {/* Detalhes e Votação */}
        <div className="p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-2 pr-8">
              <button
                onClick={() => openProfile(selectedPost.username)}
                className="flex items-center gap-3 text-left group"
              >
                <img
                  src={selectedPost.userAvatar}
                  alt={selectedPost.username}
                  className="w-11 h-11 rounded-full object-cover border border-white/20"
                />
                <div>
                  <div className="font-extrabold text-[15px] group-hover:text-breakr-lime transition">
                    @{selectedPost.username}
                  </div>
                  <div className="text-[11px] text-white/50 uppercase tracking-wider">
                    {selectedPost.createdAt} •{" "}
                    {selectedPost.universe === "quebre"
                      ? "Não Poste, Quebre"
                      : "Sua Arte na Breakr"}
                  </div>
                </div>
              </button>
            </div>

            {selectedPost.caption ? (
              <p className="mt-5 text-[14px] text-white/85 leading-relaxed whitespace-pre-wrap">
                {selectedPost.caption}
              </p>
            ) : (
              <p className="mt-5 text-[13px] italic text-white/40">
                Publicação sem legenda.
              </p>
            )}

            {/* Caixa de Votos */}
            <div className="mt-6 bg-black border border-white/15 p-4 flex items-center justify-between">
              <div>
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/50">
                  TOTAL DE CURTIDAS (VOTOS)
                </span>
                <span className="font-display text-[40px] leading-none text-white">
                  {selectedPost.likes}
                </span>
              </div>

              <button
                onClick={() => toggleLike(selectedPost.id)}
                className={`px-5 py-3.5 font-extrabold uppercase tracking-widest text-[12px] flex items-center gap-2 border-2 transition ${
                  isLiked
                    ? "bg-breakr-lime border-breakr-lime text-black"
                    : "bg-transparent border-white/30 text-white hover:border-breakr-lime hover:text-breakr-lime"
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? "fill-black" : ""}`} />
                <span>{isLiked ? "VOTO CONFIRMADO" : "VOTAR NESTE POST"}</span>
              </button>
            </div>
          </div>

          {/* Compartilhamento e Ações */}
          <div className="space-y-3 border-t border-white/10 pt-4">
            <div>
              <span className="block text-[10px] font-extrabold uppercase tracking-widest text-white/45 mb-1.5">
                LINK DIRETO PARA PEDIR VOTOS:
              </span>
              <div className="flex items-center gap-2 bg-black border border-white/15 p-2">
                <span className="text-[11px] text-white/65 truncate flex-1">
                  {shareUrl}
                </span>
                <button
                  onClick={copyShareLink}
                  className="bg-breakr-concrete text-black hover:bg-breakr-lime px-3 py-1.5 text-[11px] font-extrabold uppercase flex items-center gap-1 transition"
                >
                  <Copy className="w-3.5 h-3.5" /> Copiar
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() =>
                  shareContent({
                    title: `Vote em @${selectedPost.username} na Breakr Club!`,
                    text: `Curta o post de @${selectedPost.username} na comunidade oficial da Breakr:`,
                    url: shareUrl,
                  })
                }
                className="flex-1 bg-breakr-lime text-black hover:bg-white py-2.5 text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
              >
                <Share2 className="w-3.5 h-3.5" /> Compartilhar nos Apps
              </button>

              <button
                onClick={() => {
                  setSelectedPostId(null);
                  openContactModal("report", selectedPost.id);
                }}
                className="px-3.5 py-2.5 border border-white/20 hover:border-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 text-white/75"
              >
                <Flag className="w-3.5 h-3.5" /> Denunciar
              </button>

              {canDelete && (
                <button
                  onClick={() => deletePost(selectedPost.id)}
                  className="px-3.5 py-2.5 border border-breakr-red/50 hover:bg-breakr-red hover:text-white text-breakr-red text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Excluir
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
