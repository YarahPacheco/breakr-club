"use client";

import React, { useEffect, useState } from "react";
import { Flag, Mail, Send, X } from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";

export default function ContactModal() {
  const {
    contactModalOpen,
    contactInitialType,
    contactTargetPostId,
    closeContactModal,
    currentUser,
    submitContactOrReport,
  } = useBreakr();

  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (currentUser) {
      setSenderName(`@${currentUser.username}`);
      setSenderEmail(currentUser.email);
    }
    if (contactInitialType === "report" && contactTargetPostId) {
      setSubject(`Denúncia de publicação (${contactTargetPostId})`);
    } else {
      setSubject("");
    }
  }, [currentUser, contactInitialType, contactTargetPostId, contactModalOpen]);

  if (!contactModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitContactOrReport({
      type: contactInitialType,
      senderName,
      senderEmail,
      subject:
        subject ||
        (contactInitialType === "report"
          ? "Denúncia de conteúdo"
          : "Contato via Breakr Club"),
      message,
      targetPostId: contactTargetPostId,
    });
    setMessage("");
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-[500px] bg-breakr-card border-2 border-white/20 text-white p-6 md:p-8">
        <button
          onClick={closeContactModal}
          className="absolute top-4 right-4 w-9 h-9 grid place-items-center border border-white/20 hover:bg-white hover:text-black transition"
          aria-label="Fechar"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 bg-breakr-concrete text-black px-2.5 py-0.5 text-[10px] font-extrabold tracking-widest uppercase mb-3">
          {contactInitialType === "report" ? (
            <>
              <Flag className="w-3 h-3 text-breakr-red" /> REPORTAR CONTEÚDO
            </>
          ) : (
            <>
              <Mail className="w-3 h-3" /> ATENDIMENTO BREAKR
            </>
          )}
        </div>

        <h2 className="font-display text-[28px] uppercase leading-none">
          {contactInitialType === "report" ? "DENUNCIAR PUBLICAÇÃO" : "FALE CONOSCO"}
        </h2>
        <p className="mt-2 text-[13px] text-white/65">
          {contactInitialType === "report"
            ? "Informe o motivo (direitos autorais, imagem imprópria ou spam). Nossa moderação analisará imediatamente."
            : "Dúvidas sobre tamanhos oversized, cupons de vencedores, parcerias ou privacidade (LGPD)."}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-widest mb-1">
                SEU NOME OU @ *
              </label>
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Seu nome"
                className="w-full bg-black border border-white/20 px-3 py-2.5 text-[13px] focus:outline-none focus:border-breakr-lime"
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-widest mb-1">
                E-MAIL PARA RESPOSTA *
              </label>
              <input
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="voce@email.com"
                className="w-full bg-black border border-white/20 px-3 py-2.5 text-[13px] focus:outline-none focus:border-breakr-lime"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-widest mb-1">
              ASSUNTO *
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ex: Dúvida sobre cupom / modelagem"
              className="w-full bg-black border border-white/20 px-3 py-2.5 text-[13px] focus:outline-none focus:border-breakr-lime"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-widest mb-1">
              MENSAGEM *
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escreva sua mensagem..."
              className="w-full bg-black border border-white/20 p-3 text-[13px] focus:outline-none focus:border-breakr-lime resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-breakr-lime text-black hover:bg-white py-3.5 font-extrabold uppercase tracking-widest text-[12px] flex items-center justify-center gap-2 transition"
          >
            <Send className="w-4 h-4" /> ENVIAR PARA A GESTÃO BREAKR
          </button>
        </form>
      </div>
    </div>
  );
}
