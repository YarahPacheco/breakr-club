"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Flame,
  ImagePlus,
  Maximize2,
  Palette,
  Upload,
  X,
} from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";
import { compressImageToWebP } from "@/lib/imageCompression";
import { Universe } from "@/types/database";
import TermsOverlayModal from "@/components/TermsOverlayModal";

export default function CreatePostModal() {
  const {
    createModalOpen,
    createModalUniverse,
    closeCreateModal,
    currentUser,
    activeCycle,
    canUserPostInUniverse,
    createPost,
    openImageZoom,
  } = useBreakr();

  const [universe, setUniverse] = useState<Universe>(createModalUniverse);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [imageBlob, setImageBlob] = useState<Blob | undefined>(undefined);
  const [imageMime, setImageMime] = useState<string>("image/webp");
  const [imageExt, setImageExt] = useState<string>("webp");
  const [compressedKB, setCompressedKB] = useState<number | null>(null);
  const [caption, setCaption] = useState("");
  const [rightsAccepted, setRightsAccepted] = useState(false);
  const [termsReaderOpen, setTermsReaderOpen] = useState(false);
  const [loadingImg, setLoadingImg] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setUniverse(createModalUniverse);
    setError(null);
  }, [createModalUniverse, createModalOpen]);

  if (!createModalOpen || !currentUser) return null;

  const eligibility = canUserPostInUniverse(universe);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    setLoadingImg(true);
    try {
      const result = await compressImageToWebP(file, 1200, 0.84);
      setPreviewUrl(result.dataUrl);
      setImageBlob(result.blob);
      setImageMime(result.mimeType);
      setImageExt(result.ext);
      setCompressedKB(result.sizeKB);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao processar imagem.");
    } finally {
      setLoadingImg(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await createPost({
        universe,
        imageUrl: previewUrl,
        imageBlob,
        mimeType: imageMime,
        ext: imageExt,
        caption,
        rightsAccepted,
      });
      if (!res.ok) {
        setError(res.error || "Não foi possível publicar.");
        return;
      }
      setPreviewUrl("");
      setImageBlob(undefined);
      setCompressedKB(null);
      setCaption("");
      setRightsAccepted(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-post-title"
      >
        <div className="relative w-full max-w-[920px] bg-breakr-card border-2 border-white/20 text-white grid md:grid-cols-[1.15fr_0.85fr]">
          {/* Coluna Esquerda: Formulário */}
          <form
            onSubmit={handleSubmit}
            className="p-6 md:p-8 border-b md:border-b-0 md:border-r border-white/10 space-y-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-breakr-lime">
                  {activeCycle ? activeCycle.title : "COMPETIÇÃO BREAKR"}
                </span>
                <h2
                  id="create-post-title"
                  className="font-display text-[30px] uppercase leading-none mt-1"
                >
                  NOVA PUBLICAÇÃO
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCreateModal}
                className="w-9 h-9 grid place-items-center border border-white/20 hover:bg-white hover:text-black transition"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Seletor de Aba */}
            <div>
              <span className="block text-[11px] font-extrabold uppercase tracking-wider mb-2">
                ESCOLHA A COMPETIÇÃO (1 POST POR ABA NO CICLO)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUniverse("quebre");
                    setError(null);
                  }}
                  className={`p-3 border text-left transition flex items-center gap-2 ${
                    universe === "quebre"
                      ? "bg-breakr-lime text-black border-breakr-lime font-extrabold"
                      : "bg-black border-white/15 text-white/70 hover:text-white"
                  }`}
                >
                  <Flame className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] uppercase tracking-wider">
                    01. Não Poste, Quebre
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setUniverse("arte");
                    setError(null);
                  }}
                  className={`p-3 border text-left transition flex items-center gap-2 ${
                    universe === "arte"
                      ? "bg-breakr-red text-white border-breakr-red font-extrabold"
                      : "bg-black border-white/15 text-white/70 hover:text-white"
                  }`}
                >
                  <Palette className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] uppercase tracking-wider">
                    02. Sua Arte na Breakr
                  </span>
                </button>
              </div>
            </div>

            {!eligibility.allowed && (
              <div className="bg-amber-500/15 border border-amber-400 text-amber-200 p-3.5 text-[12px] flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>{eligibility.reason}</span>
              </div>
            )}

            {error && (
              <div className="bg-breakr-red/20 border border-breakr-red text-white p-3 text-[12px]">
                {error}
              </div>
            )}

            {/* Área de Upload (1 foto por post) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-extrabold uppercase tracking-wider">
                  IMAGEM (1 FOTO POR POST) *
                </label>
                {compressedKB && (
                  <span className="text-[10px] font-bold text-breakr-lime inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Otimizada WebP ({compressedKB} KB)
                  </span>
                )}
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-white/25 hover:border-breakr-lime bg-black p-6 text-center cursor-pointer transition relative overflow-hidden min-h-[190px] grid place-items-center"
              >
                {loadingImg ? (
                  <p className="text-[12px] font-bold uppercase tracking-wider text-breakr-lime animate-pulse">
                    Comprimindo imagem para alta velocidade...
                  </p>
                ) : previewUrl ? (
                  <div className="space-y-2">
                    <img
                      src={previewUrl}
                      alt="Prévia do upload"
                      className="max-h-[180px] mx-auto object-contain"
                    />
                    <span className="inline-block text-[11px] underline text-white/75">
                      Clique para trocar a imagem
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <ImagePlus className="w-8 h-8 mx-auto text-white/40" />
                    <p className="text-[12px] font-extrabold uppercase tracking-wider">
                      CLIQUE OU ARRASTE SUA IMAGEM AQUI
                    </p>
                    <p className="text-[11px] text-white/50">
                      JPG, PNG ou WebP • Otimização automática inteligente
                    </p>
                    <span className="inline-flex items-center gap-1.5 bg-white text-black px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-wider mt-2">
                      <Upload className="w-3.5 h-3.5" /> Escolher Arquivo
                    </span>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>

            {/* Legenda Opcional */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-extrabold uppercase tracking-wider">
                  LEGENDA (OPCIONAL)
                </label>
                <span className="text-[11px] text-white/45">{caption.length}/240</span>
              </div>
              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value.slice(0, 240))}
                placeholder={
                  universe === "quebre"
                    ? "Conte onde foi a foto, a manobra ou o rolê..."
                    : "Conte o conceito da sua arte ou onde imaginou a estampa..."
                }
                className="w-full bg-black border border-white/20 p-3 text-[13px] focus:outline-none focus:border-breakr-lime resize-none"
              />
            </div>

            {/* Declaração de Direitos Autorais e Segurança */}
            <label className="flex items-start gap-2.5 p-3 bg-black border border-white/15 cursor-pointer text-[11px] text-white/80 leading-relaxed">
              <input
                type="checkbox"
                checked={rightsAccepted}
                onChange={(e) => setRightsAccepted(e.target.checked)}
                className="mt-0.5 accent-[#D2FF00]"
              />
              <span>
                Declaro ser autor(a) original desta imagem (sem plágio ou marcas
                de terceiros), que não há prática ilegal, e autorizo sua
                exibição na comunidade e canais Breakr conforme os{" "}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setTermsReaderOpen(true);
                  }}
                  className="underline text-breakr-lime font-bold"
                >
                  Termos e Direitos Autorais
                </button>
                . *
              </span>
            </label>

            <button
              type="submit"
              disabled={
                !eligibility.allowed ||
                !previewUrl ||
                !rightsAccepted ||
                loadingImg ||
                submitting
              }
              className={`w-full py-4 font-extrabold uppercase tracking-wider text-[13px] transition disabled:opacity-35 ${
                universe === "quebre"
                  ? "bg-breakr-lime text-black hover:bg-white"
                  : "bg-breakr-red text-white hover:bg-white hover:text-black"
              }`}
            >
              {submitting
                ? "PUBLICANDO IMAGEM..."
                : "ENVIAR PARA APROVAÇÃO E RANKING →"}
            </button>
          </form>

          {/* Coluna Direita: Prévia do Card */}
          <div className="p-6 md:p-8 bg-black flex flex-col justify-between">
            <div>
              <span className="block text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/50 mb-3">
                PRÉ-VISUALIZAÇÃO NO FEED
              </span>

              <div className="border border-white/15 bg-breakr-card overflow-hidden">
                <div className="aspect-[4/3] bg-[#0B0B0D] grid place-items-center overflow-hidden relative">
                  {previewUrl ? (
                    <>
                      <img
                        src={previewUrl}
                        alt="Preview card"
                        onClick={() =>
                          openImageZoom({
                            url: previewUrl,
                            username: currentUser.username,
                            caption,
                          })
                        }
                        className="w-full h-full object-cover cursor-zoom-in"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          openImageZoom({
                            url: previewUrl,
                            username: currentUser.username,
                            caption,
                          })
                        }
                        className="absolute bottom-2.5 right-2.5 bg-black/85 hover:bg-breakr-lime hover:text-black border border-white/30 text-white px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1 transition"
                      >
                        <Maximize2 className="w-3 h-3" />
                        <span>Expandir</span>
                      </button>
                    </>
                  ) : (
                    <span className="text-[11px] uppercase tracking-wider text-white/30 font-bold">
                      Sua foto aparecerá aqui
                    </span>
                  )}
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                      universe === "quebre"
                        ? "bg-breakr-lime text-black"
                        : "bg-breakr-red text-white"
                    }`}
                  >
                    {universe === "quebre" ? "NÃO POSTE, QUEBRE" : "SUA ARTE NA BREAKR"}
                  </span>
                </div>

                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.username}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                    <span className="text-[12px] font-bold">@{currentUser.username}</span>
                  </div>
                  {caption && (
                    <p className="mt-2 text-[12px] text-white/80 line-clamp-3">
                      {caption}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-breakr-concrete text-black p-4 text-[12px] space-y-1.5">
              <p className="font-extrabold uppercase tracking-wider text-[11px]">
                COMO FUNCIONA A MODERAÇÃO:
              </p>
              <p className="text-black/80 leading-snug">
                Para manter a comunidade segura e autêntica, todo envio passa por
                aprovação rápida da equipe Breakr antes de ficar visível no ranking.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de leitura dos Termos com "Li e Aceito — Continuar" sem fechar a publicação */}
      <TermsOverlayModal
        open={termsReaderOpen}
        onClose={() => setTermsReaderOpen(false)}
        onAccept={() => setRightsAccepted(true)}
      />
    </>
  );
}
