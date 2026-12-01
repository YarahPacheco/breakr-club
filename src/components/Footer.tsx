"use client";

import React from "react";
import { Code2, ExternalLink, Mail, Shield } from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";
import { INSTAGRAM_URL } from "@/lib/supabase";

export default function Footer() {
  const { setView, openOfficialStore, openContactModal, companyCnpj } = useBreakr();

  return (
    <footer className="mt-16 bg-breakr-concrete text-black border-t-4 border-breakr-lime">
      {/* Bloco Principal Claro (Contraste Editorial Streetwear + Confiança) */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-12 md:py-16 grid md:grid-cols-[1.3fr_0.7fr] gap-10 items-start">
        <div>
          <div className="inline-block bg-black text-breakr-lime text-[10px] font-extrabold tracking-[0.25em] px-3 py-1 uppercase mb-4">
            BREAKR STORE // COMUNIDADE OFICIAL
          </div>
          <h3 className="font-display text-[38px] md:text-[56px] leading-[0.9] uppercase tracking-tight text-black">
            QUEBRE A REGRA.
            <br />
            VISTA SUA VERDADE.
          </h3>
          <p className="mt-4 text-[14px] md:text-[15px] text-black/75 max-w-[54ch] leading-relaxed font-medium">
            Modelagem oversized pesada com estampas autorais desenvolvidas pela
            própria marca e inspiradas pela nossa comunidade. Participe dos
            ciclos, conquiste descontos exclusivos e faça parte do próximo drop.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => openOfficialStore("footer_cta")}
              className="bg-black text-white hover:bg-breakr-lime hover:text-black border-2 border-black transition-colors px-6 py-3.5 text-[12px] font-extrabold uppercase tracking-widest flex items-center gap-2"
            >
              <span>CONHECER A LOJA OFICIAL</span>
              <ExternalLink className="w-4 h-4" />
            </button>

            <button
              onClick={() => openContactModal("contact")}
              className="bg-transparent text-black hover:bg-black hover:text-white border-2 border-black transition-colors px-6 py-3.5 text-[12px] font-extrabold uppercase tracking-widest flex items-center gap-2"
            >
              <Mail className="w-4 h-4" />
              <span>FALE CONOSCO</span>
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-8 text-[13px]">
          <div>
            <h4 className="font-extrabold uppercase tracking-widest text-[11px] text-black/50 mb-3">
              NAVEGAÇÃO
            </h4>
            <ul className="space-y-2.5 font-bold">
              <li>
                <button
                  onClick={() => {
                    setView("quebre");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="hover:underline"
                >
                  01. Não Poste, Quebre
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setView("arte");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="hover:underline"
                >
                  02. Sua Arte na Breakr
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setView("hall");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="hover:underline"
                >
                  03. Hall da Fama (Vencedores)
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setView("terms");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Termos de Uso e LGPD
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold uppercase tracking-widest text-[11px] text-black/50 mb-3">
              INSTITUCIONAL BREAKR
            </h4>
            <div className="space-y-2 text-black/80 font-medium">
              <p className="font-bold text-black">Breakr Streetwear</p>
              <p className="text-[12px]">{companyCnpj}</p>
              <p className="pt-1">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-black underline hover:opacity-75"
                >
                  Instagram Oficial (@breakr2025)
                  <ExternalLink className="w-3 h-3" />
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Barra Inferior com Assinatura Técnica Oficial da Desenvolvedora */}
      <div className="bg-black text-white border-t border-white/15">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-3 text-[12px]">
          <div className="text-white/60 text-center md:text-left">
            © {new Date().getFullYear()} <strong className="text-white">BREAKR</strong> • Todos os direitos reservados.
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-white/85">
            <Code2 className="w-4 h-4 text-breakr-lime" />
            <span>Desenvolvido por</span>
            <strong className="text-breakr-lime font-bold">
              Yarah Pacheco Silva de Oliveira
            </strong>
            <span className="text-white/30">•</span>
            <a
              href="https://github.com/YarahPacheco"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-breakr-lime transition-colors"
            >
              GitHub
            </a>
            <span className="text-white/30">•</span>
            <a
              href="https://www.linkedin.com/in/yarah-pacheco"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-breakr-lime transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
