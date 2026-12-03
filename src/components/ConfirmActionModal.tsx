"use client";

import React from "react";
import { AlertTriangle, X } from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";

export default function ConfirmActionModal() {
  const { confirmDialog, closeConfirmDialog } = useBreakr();

  if (!confirmDialog) return null;

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-sm grid place-items-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={closeConfirmDialog}
    >
      <div
        className="w-full max-w-[440px] bg-breakr-card border-2 border-white/25 text-white p-6 space-y-5 shadow-[6px_6px_0px_#000]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-breakr-red/20 border border-breakr-red text-breakr-red grid place-items-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2
              id="confirm-dialog-title"
              className="font-sans text-[16px] font-black uppercase tracking-wider text-white"
            >
              {confirmDialog.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={closeConfirmDialog}
            className="w-8 h-8 grid place-items-center border border-white/20 hover:bg-white hover:text-black transition shrink-0"
            aria-label="Cancelar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[14px] text-white/85 leading-relaxed">
          {confirmDialog.message}
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={closeConfirmDialog}
            className="px-4 py-2.5 border border-white/25 hover:border-white text-[12px] font-extrabold uppercase tracking-wider text-white transition"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              const fn = confirmDialog.onConfirm;
              closeConfirmDialog();
              fn();
            }}
            className="px-5 py-2.5 bg-breakr-red hover:bg-white hover:text-black text-white text-[12px] font-extrabold uppercase tracking-wider transition"
          >
            {confirmDialog.confirmLabel || "Sim, Excluir"}
          </button>
        </div>
      </div>
    </div>
  );
}
