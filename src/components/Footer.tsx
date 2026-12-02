"use client";

import React from "react";
import { Code2, ExternalLink, Mail, Shield } from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";
import { INSTAGRAM_URL } from "@/lib/supabase";
import BreakrLogo from "@/components/BreakrLogo";

export default function Footer() {
  const { setView, openOfficialStore, openContactModal, companyCnpj } = useBreakr();

  return (
    <footer className="mt-16 bg-[#121216] text-white border-t-4 border-breakr-lime">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-12 md:py-16 grid md:grid-cols-[1.3fr_0.7fr] gap-10 items-start">
        <div>
          <BreakrLogo className="h-10 w-auto" />

          <h3 className="font-display text-[36px] md:text-[52px] leading-[0.9] uppercase mt-5 text-white">
            BREAKR É ATITUDE.
            <br />
            <span className="text-breakr-lime">MOVIMENTO É LIBERDADE.</span>
          </h3>

          <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-extrabold uppercase tracking-widest text-breakr-lime">
            <span className="border border-white/20 bg-white/5 px-2.5 py-1">
              STREETWEAR URBANO
            </span>
            <span className="border border-white/20 bg-white/5 px-2.5 py-1">
              POSTE E CONCORRA A PRÊMIOS
            </span>
            <span className="border border-white/20 bg-white/5 px-2.5 py-1">
              SUA ARTE ESTAMPADA
            </span>
          </div>

          <p className="mt-4 text-[14px] md:text-[15px] text-white/85 max-w-[56ch] leading-relaxed">
            Streetwear urbano com modelagem pesada e estampas autorais
            desenvolvidas pela própria marca e inspiradas pela nossa comunidade.
            Participe dos ciclos, conquiste descontos exclusivos e faça parte do
            próximo drop.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => openOfficialStore("footer_cta")}
              className="bg-breakr-lime text-black hover:bg-white transition-colors px-6 py-3.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-2"
            >
              <span>IR PARA A LOJA OFICIAL</span>
              <ExternalLink className="w-4 h-4" />
            </button>

            <button
              onClick={() => openContactModal("contact")}
              className="bg-transparent text-white hover:bg-white hover:text-black border border-white/35 transition-colors px-6 py-3.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-2"
            >
              <Mail className="w-4 h-4" />
              <span>FALE CONOSCO</span>
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-8 text-[13px]">
          <div>
            <h4 className="font-extrabold uppercase tracking-widest text-[11px] text-white/50 mb-3">
              NAVEGAÇÃO
            </h4>
            <ul className="space-y-2.5 font-semibold text-white/85">
              <li>
                <button
                  onClick={() => {
                    setView("quebre");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="hover:text-breakr-lime transition-colors"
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
                  className="hover:text-breakr-lime transition-colors"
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
                  className="hover:text-breakr-lime transition-colors"
                >
                  03. Hall da Fama
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setView("terms");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-1.5 hover:text-breakr-lime transition-colors"
                >
                  <Shield className="w-3.5 h-3.5 text-breakr-lime" />
                  Termos de Uso e LGPD
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold uppercase tracking-widest text-[11px] text-white/50 mb-3">
              INSTITUCIONAL BREAKR
            </h4>
            <div className="space-y-2 text-white/85">
              <p className="font-bold text-white">BREAKR</p>
              <p className="text-[12px] text-white/75">{companyCnpj}</p>
              <p className="text-[12px] text-white/60">São Paulo, Brasil</p>
              <div className="pt-1.5 text-[12px]">
                <span className="block font-semibold text-white/90">
                  Instagram Oficial
                </span>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1 font-extrabold text-breakr-lime underline hover:text-white transition-colors"
                >
                  <span>@breakr2025</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Barra Inferior com Assinatura Técnica Oficial da Desenvolvedora */}
      <div className="bg-black text-white border-t border-white/15">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-3 text-[12px]">
          <div className="text-white/60 text-center md:text-left">
            © {new Date().getFullYear()} <strong className="text-white">BREAKR</strong> •{" "}
            <span>{companyCnpj}</span>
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
