"use client";

import React, { useEffect, useState } from "react";
import { Minimize2, X, ZoomIn } from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";

export default function ImageLightboxModal() {
  const { zoomImage, closeImageZoom } = useBreakr();
  const [actualSize, setActualSize] = useState(false);

  useEffect(() => {
    setActualSize(false);
  }, [zoomImage]);

  useEffect(() => {
    if (!zoomImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeImageZoom();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomImage, closeImageZoom]);

  if (!zoomImage) return null;

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/95 backdrop-blur-md flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Visualização da imagem em tela cheia"
      onClick={closeImageZoom}
    >
      {/* Barra Superior */}
      <div
        className="px-4 py-3 bg-black/90 border-b border-white/15 flex items-center justify-between gap-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          {zoomImage.username && (
            <span className="font-extrabold text-[13px] text-breakr-lime mr-2">
              @{zoomImage.username.replace(/^@/, "")}
            </span>
          )}
          {zoomImage.caption && (
            <span className="text-[12px] text-white/75 truncate hidden sm:inline">
              {zoomImage.caption}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActualSize((v) => !v)}
            className="px-3 py-2 bg-white/10 hover:bg-breakr-lime hover:text-black border border-white/25 text-white text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 transition"
          >
            {actualSize ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Ajustar à Tela</span>
              </>
            ) : (
              <>
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Tamanho Real (100%)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={closeImageZoom}
            className="px-3 py-2 bg-white text-black hover:bg-breakr-lime text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1 transition"
            aria-label="Fechar tela cheia"
          >
            <X className="w-4 h-4" />
            <span>Fechar</span>
          </button>
        </div>
      </div>

      {/* Área da Imagem */}
      <div
        className={`flex-1 overflow-auto p-3 sm:p-6 flex ${
          actualSize ? "items-start justify-center" : "items-center justify-center"
        }`}
        onClick={closeImageZoom}
      >
        <img
          src={zoomImage.url}
          alt={zoomImage.caption || "Imagem expandida"}
          onClick={(e) => {
            e.stopPropagation();
            setActualSize((v) => !v);
          }}
          title={
            actualSize
              ? "Clique para ajustar à tela"
              : "Clique para ver no tamanho real"
          }
          className={
            actualSize
              ? "max-w-none w-auto h-auto cursor-zoom-out select-none shadow-2xl"
              : "max-w-[95vw] max-h-[85vh] w-auto h-auto object-contain cursor-zoom-in select-none shadow-2xl"
          }
        />
      </div>
    </div>
  );
}
