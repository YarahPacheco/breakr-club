"use client";

import React from "react";
import { Check, Shield, X } from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";

/**
 * Modal sobreposto de Termos de Uso, Direitos Autorais e LGPD.
 * Permite ler os termos sem sair do modal de Cadastro ou de Publicação
 * (preservando a foto/dados já preenchidos) e clicar em "Li e Aceito — Continuar".
 */
export default function TermsOverlayModal({
  open,
  onClose,
  onAccept,
}: {
  open: boolean;
  onClose: () => void;
  onAccept: () => void;
}) {
  const { companyCnpj } = useBreakr();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-overlay-title"
    >
      <div className="relative w-full max-w-[680px] bg-breakr-concrete text-black border-2 border-black shadow-[6px_6px_0px_#D2FF00] flex flex-col max-h-[88vh]">
        {/* Topo fixo */}
        <div className="p-5 border-b-2 border-black/15 flex items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2">
            <span className="bg-black text-breakr-lime px-2.5 py-1 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" /> LGPD & DIREITOS AUTORAIS
            </span>
            <h3
              id="terms-overlay-title"
              className="font-sans font-black text-[16px] sm:text-[18px] uppercase tracking-tight"
            >
              TERMOS DE USO E PRIVACIDADE
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 grid place-items-center border border-black/30 hover:bg-black hover:text-white transition"
            aria-label="Fechar leitura dos termos"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conteúdo rolável */}
        <div className="p-5 md:p-6 overflow-y-auto space-y-4 text-[13px] leading-relaxed text-black/85">
          <div>
            <h4 className="font-extrabold uppercase text-black text-[13px]">
              1. Minimização de Dados e Privacidade (Lei nº 13.709/2018 — LGPD)
            </h4>
            <p className="mt-1">
              A comunidade <strong>Breakr Club</strong> coleta apenas os dados
              essenciais para funcionamento dos ciclos de votação:{" "}
              <strong>e-mail</strong>, <strong>senha criptografada</strong> e{" "}
              <strong>@username</strong>, além de bio e link externo opcionais.
            </p>
          </div>

          <div>
            <h4 className="font-extrabold uppercase text-black text-[13px]">
              2. Finalidade do E-mail e Exclusão de Conta (Art. 18 da LGPD)
            </h4>
            <p className="mt-1">
              Seu e-mail nunca fica público. Ele é usado apenas para acesso à
              conta e envio de cupons/benefícios caso você fique entre os
              vencedores. Você pode editar ou excluir sua conta e seus posts a
              qualquer momento em seu Perfil.
            </p>
          </div>

          <div>
            <h4 className="font-extrabold uppercase text-black text-[13px]">
              3. Autoria Original e Exibição (&ldquo;Sua Arte na Breakr&rdquo;)
            </h4>
            <p className="mt-1">
              Ao publicar, você declara ser autor(a) original da foto ou arte
              enviada (sem plágio ou marcas de terceiros) e autoriza sua
              exibição gratuita na plataforma e redes oficiais da Breakr com
              crédito ao seu <code>@username</code>. Caso sua arte seja
              escolhida para estampar uma camiseta oficial, a equipe Breakr
              entrará em contato pelo e-mail cadastrado.
            </p>
          </div>

          <div>
            <h4 className="font-extrabold uppercase text-black text-[13px]">
              4. Segurança, Moderação e Regras dos Ciclos
            </h4>
            <p className="mt-1">
              A Breakr não incentiva atos ilegais ou de risco à integridade
              física. Todo post passa por aprovação prévia antes de ir ao ar.
              Limite de 1 post por aba em cada ciclo e 1 voto por publicação.
            </p>
          </div>

          <p className="pt-2 border-t border-black/15 text-[11px] text-black/65">
            Responsável Institucional: <strong>BREAKR</strong> ({companyCnpj}).
          </p>
        </div>

        {/* Rodapé com botão "Aceitar e Continuar" */}
        <div className="p-4 border-t-2 border-black/15 bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 border-2 border-black text-[12px] font-extrabold uppercase tracking-wider hover:bg-black/5 transition"
          >
            Voltar sem marcar
          </button>
          <button
            type="button"
            onClick={() => {
              onAccept();
              onClose();
            }}
            className="px-6 py-2.5 bg-black text-breakr-lime hover:bg-breakr-lime hover:text-black border-2 border-black text-[12px] font-black uppercase tracking-wider flex items-center justify-center gap-2 transition"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>LI E ACEITO — CONTINUAR</span>
          </button>
        </div>
      </div>
    </div>
  );
}
