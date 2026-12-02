"use client";

import React from "react";
import { Copy, ExternalLink, MessageCircle, Send, Share2, X } from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";

export default function ShareSheetModal() {
  const { sharePayload, closeShareSheet, notify } = useBreakr();

  if (!sharePayload) return null;

  const encodedText = encodeURIComponent(
    `${sharePayload.text} ${sharePayload.url}`
  );
  const encodedUrl = encodeURIComponent(sharePayload.url);

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
  const telegramUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(
    sharePayload.text
  )}`;

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: sharePayload.title,
          text: sharePayload.text,
          url: sharePayload.url,
        });
        closeShareSheet();
      } catch {
        // Usuário fechou a gaveta nativa
      }
    }
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(sharePayload.url);
    notify("Link copiado! Cole nos seus Stories ou redes sociais.");
    closeShareSheet();
  };

  return (
    <div
      className="fixed inset-0 z-[65] bg-black/80 backdrop-blur-sm grid place-items-end sm:place-items-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full sm:max-w-[440px] bg-breakr-card border-t-2 sm:border-2 border-breakr-lime text-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-breakr-lime" />
            <h3 className="font-sans font-black text-[16px] uppercase tracking-tight">
              COMPARTILHAR
            </h3>
          </div>
          <button
            onClick={closeShareSheet}
            className="w-8 h-8 grid place-items-center border border-white/20 hover:bg-white hover:text-black transition"
            aria-label="Fechar opções de compartilhamento"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[12px] text-white/75 leading-snug">
          {sharePayload.title}
        </p>

        <div className="grid gap-2.5">
          {typeof navigator !== "undefined" &&
            typeof navigator.share === "function" && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="w-full bg-breakr-lime text-black hover:bg-white py-3 px-4 text-[12px] font-black uppercase tracking-wider flex items-center justify-between transition"
              >
                <span className="flex items-center gap-2">
                  <Share2 className="w-4 h-4" /> Mais Aplicativos do Aparelho
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeShareSheet}
            className="w-full bg-[#25D366] text-black hover:opacity-90 py-3 px-4 text-[12px] font-black uppercase tracking-wider flex items-center justify-between transition"
          >
            <span className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4" /> Enviar no WhatsApp
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeShareSheet}
            className="w-full bg-[#2AABEE] text-black hover:opacity-90 py-3 px-4 text-[12px] font-black uppercase tracking-wider flex items-center justify-between transition"
          >
            <span className="flex items-center gap-2">
              <Send className="w-4 h-4" /> Enviar no Telegram
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="w-full bg-breakr-concrete text-black hover:bg-breakr-lime py-3 px-4 text-[12px] font-black uppercase tracking-wider flex items-center justify-between transition"
          >
            <span className="flex items-center gap-2">
              <Copy className="w-4 h-4" /> Copiar Link (p/ Stories etc.)
            </span>
            <span className="text-[10px] font-bold underline">COPIAR</span>
          </button>
        </div>
      </div>
    </div>
  );
}
