"use client";

import React, { useMemo, useState } from "react";
import {
  Ban,
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Inbox,
  Lock,
  Maximize2,
  Play,
  Search,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";
import { Post } from "@/types/database";

type AdminTab = "moderation" | "cycles" | "users" | "inbox";

export default function AdminDashboardView() {
  const {
    currentUser,
    profiles,
    posts,
    activeCycle,
    hallOfFame,
    messages,
    storeClicks,
    companyCnpj,
    updateCompanyCnpj,
    moderatePost,
    deletePost,
    toggleBlockUser,
    closeActiveCycleAndArchive,
    startNewCycle,
    updateHallStoreLink,
    toggleResolveMessage,
    switchDemoRole,
    notify,
  } = useBreakr();

  const [tab, setTab] = useState<AdminTab>("moderation");
  const [userSearch, setUserSearch] = useState("");
  const [cnpjInput, setCnpjInput] = useState(companyCnpj);
  const [expandedPost, setExpandedPost] = useState<Post | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newDays, setNewDays] = useState(15);
  const [newPrize1, setNewPrize1] = useState(
    "Cupom 50% OFF + Benefício Especial (Aba 2: arte pode virar camiseta oficial)"
  );
  const [newPrize2, setNewPrize2] = useState(
    "Cupom 30% OFF + Frete Grátis na Loja Breakr"
  );
  const [newPrize3, setNewPrize3] = useState(
    "Cupom 20% OFF + Destaque Oficial nas Redes Breakr"
  );
  const [hofLinks, setHofLinks] = useState<Record<string, string>>({});

  const pendingPosts = useMemo(
    () => posts.filter((p) => p.status === "pending"),
    [posts]
  );

  const approvedPosts = useMemo(
    () => posts.filter((p) => p.status === "approved"),
    [posts]
  );

  const totalVotesInCycle = useMemo(() => {
    return approvedPosts
      .filter((p) => !activeCycle || p.cycleId === activeCycle.id)
      .reduce((sum, p) => sum + p.likes, 0);
  }, [approvedPosts, activeCycle]);

  const winningArtworks = useMemo(
    () => hallOfFame.filter((h) => h.universe === "arte"),
    [hallOfFame]
  );

  const currentLeaders = useMemo(() => {
    if (!activeCycle) return [];
    const list: Array<{
      universeLabel: string;
      rank: number;
      username: string;
      email: string;
      likes: number;
    }> = [];

    (["quebre", "arte"] as const).forEach((u) => {
      const top = [...approvedPosts]
        .filter((p) => p.cycleId === activeCycle.id && p.universe === u)
        .sort((a, b) => b.likes - a.likes)
        .slice(0, 3);

      top.forEach((item, idx) => {
        const userObj = profiles.find((prof) => prof.id === item.userId);
        list.push({
          universeLabel: u === "quebre" ? "Não Poste, Quebre" : "Sua Arte na Breakr",
          rank: idx + 1,
          username: item.username,
          email: userObj?.email || "-",
          likes: item.likes,
        });
      });
    });

    return list;
  }, [activeCycle, approvedPosts, profiles]);

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="pt-12 max-w-[540px] mx-auto text-center bg-breakr-card border-2 border-white/15 p-8 space-y-4">
        <ShieldAlert className="w-10 h-10 text-breakr-red mx-auto" />
        <h1 className="font-sans font-black text-[24px] uppercase tracking-tight">
          ÁREA RESTRITA AO GESTOR BREAKR
        </h1>
        <p className="text-[13px] text-white/75">
          Para testar ou administrar ciclos, aprovações de fotos e métricas de
          conversão, ative o perfil administrativo.
        </p>
        <button
          onClick={() => switchDemoRole("admin")}
          className="bg-breakr-lime text-black px-6 py-3 text-[12px] font-extrabold uppercase tracking-wider"
        >
          ENTRAR COMO GESTOR (DEMONSTRAÇÃO)
        </button>
      </div>
    );
  }

  const filteredProfiles = profiles.filter((p) => {
    const q = userSearch.trim().toLowerCase().replace(/^@/, "");
    return (
      !q ||
      p.username.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q)
    );
  });

  const handleStartCycle = (e: React.FormEvent) => {
    e.preventDefault();
    startNewCycle({
      title: newTitle,
      durationDays: newDays,
      prizeFirst: newPrize1,
      prizeSecond: newPrize2,
      prizeThird: newPrize3,
    });
    setNewTitle("");
  };

  return (
    <div className="pt-6 md:pt-10 space-y-8">
      {/* Cabeçalho Admin */}
      <div>
        <span className="inline-block bg-breakr-red text-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.2em]">
          PAINEL DO GESTOR BREAKR
        </span>
        <h1 className="font-display text-[36px] md:text-[48px] uppercase leading-[0.92] mt-2">
          GESTÃO SIMPLIFICADA & MÉTRICAS
        </h1>
        <p className="text-[13px] text-white/75 mt-1.5">
          Amplie e aprove publicações antes de irem para o ar, gerencie ciclos,
          copie o e-mail dos vencedores e acompanhe os cliques enviados para a loja.
        </p>
      </div>

      {/* MÉTRICAS DO MVP — Títulos em alto destaque com fonte nítida */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-breakr-concrete text-black border-2 border-black p-5 shadow-[4px_4px_0px_#D2FF00]">
          <span className="inline-block bg-black text-white px-2.5 py-1 font-sans text-[11px] font-black uppercase tracking-wider">
            MEMBROS CADASTRADOS
          </span>
          <span className="font-sans font-black text-[36px] leading-none mt-3 block text-black">
            {profiles.length}
          </span>
          <span className="text-[12px] font-bold text-black/80 mt-1.5 block">
            {profiles.filter((p) => p.marketingOptIn).length} aceitam cupons por e-mail
          </span>
        </div>

        <div className="bg-breakr-card border-2 border-breakr-lime p-5">
          <span className="inline-block bg-breakr-lime text-black px-2.5 py-1 font-sans text-[11px] font-black uppercase tracking-wider">
            POSTS AGUARDANDO APROVAÇÃO
          </span>
          <span className="font-sans font-black text-[36px] leading-none text-breakr-lime mt-3 block">
            {pendingPosts.length}
          </span>
          <span className="text-[12px] font-semibold text-white/80 mt-1.5 block">
            {approvedPosts.length} posts ativos no ar
          </span>
        </div>

        <div className="bg-breakr-card border-2 border-white/35 p-5">
          <span className="inline-block bg-white text-black px-2.5 py-1 font-sans text-[11px] font-black uppercase tracking-wider">
            VOTOS NO CICLO ATUAL
          </span>
          <span className="font-sans font-black text-[36px] leading-none text-white mt-3 block">
            {totalVotesInCycle}
          </span>
          <span className="text-[12px] font-semibold text-white/80 mt-1.5 block">
            Engajamento orgânico real
          </span>
        </div>

        <div className="bg-breakr-lime text-black border-2 border-black p-5 shadow-[4px_4px_0px_#FFF]">
          <span className="inline-block bg-black text-breakr-lime px-2.5 py-1 font-sans text-[11px] font-black uppercase tracking-wider">
            CLIQUES PARA A LOJA (NUVEMSHOP)
          </span>
          <span className="font-sans font-black text-[36px] leading-none mt-3 block text-black">
            {storeClicks.length}
          </span>
          <span className="text-[12px] font-extrabold inline-flex items-center gap-1 mt-1.5">
            <ExternalLink className="w-3.5 h-3.5" /> Tráfego direto c/ UTM
          </span>
        </div>
      </div>

      {/* Sub-abas do Painel Admin */}
      <div className="flex flex-wrap gap-2 border-b border-white/15 pb-3">
        <button
          onClick={() => setTab("moderation")}
          className={`px-4 py-2.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-2 transition ${
            tab === "moderation"
              ? "bg-breakr-lime text-black"
              : "bg-breakr-card border border-white/15 text-white/80 hover:text-white"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>1. Aprovar Posts ({pendingPosts.length})</span>
        </button>

        <button
          onClick={() => setTab("cycles")}
          className={`px-4 py-2.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-2 transition ${
            tab === "cycles"
              ? "bg-breakr-lime text-black"
              : "bg-breakr-card border border-white/15 text-white/80 hover:text-white"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>2. Ciclos & Vencedores</span>
        </button>

        <button
          onClick={() => setTab("users")}
          className={`px-4 py-2.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-2 transition ${
            tab === "users"
              ? "bg-breakr-lime text-black"
              : "bg-breakr-card border border-white/15 text-white/80 hover:text-white"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>3. Perfis ({profiles.length})</span>
        </button>

        <button
          onClick={() => setTab("inbox")}
          className={`px-4 py-2.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-2 transition ${
            tab === "inbox"
              ? "bg-breakr-lime text-black"
              : "bg-breakr-card border border-white/15 text-white/80 hover:text-white"
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>
            4. Fale Conosco & CNPJ ({messages.filter((m) => !m.resolved).length})
          </span>
        </button>
      </div>

      {/* ABA 1: MODERAÇÃO DE POSTS COM BOTÃO DE AMPLIAR IMAGEM */}
      {tab === "moderation" && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-breakr-card border border-white/15 p-5 space-y-4">
            <h2 className="font-sans font-black text-[18px] uppercase tracking-tight">
              AGUARDANDO SUA APROVAÇÃO ({pendingPosts.length})
            </h2>
            {pendingPosts.length === 0 ? (
              <div className="border border-dashed border-white/20 p-8 text-center text-white/55 text-[13px]">
                Tudo em dia! Nenhum post pendente na fila.
              </div>
            ) : (
              <div className="space-y-4">
                {pendingPosts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-black border border-white/20 p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row gap-4">
                      {/* Miniatura Clicável para Ampliar */}
                      <button
                        type="button"
                        onClick={() => setExpandedPost(p)}
                        className="relative w-full sm:w-36 h-44 sm:h-36 overflow-hidden border border-white/20 shrink-0 group bg-[#111]"
                        title="Clique para ver a imagem em tamanho grande"
                      >
                        <img
                          src={p.imageUrl}
                          alt={p.caption}
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />
                        <span className="absolute bottom-1.5 inset-x-1.5 bg-black/85 border border-white/25 text-breakr-lime py-1 px-2 text-[10px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1">
                          <Maximize2 className="w-3 h-3" /> Ampliar Foto
                        </span>
                      </button>

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <span
                          className={`inline-block px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                            p.universe === "quebre"
                              ? "bg-breakr-lime text-black"
                              : "bg-breakr-red text-white"
                          }`}
                        >
                          {p.universe === "quebre"
                            ? "01. Não Poste, Quebre"
                            : "02. Sua Arte na Breakr"}
                        </span>
                        <div className="font-extrabold text-[15px]">
                          @{p.username}{" "}
                          <span className="text-white/50 font-normal text-[11px]">
                            • {p.createdAt}
                          </span>
                        </div>
                        <p className="text-[13px] text-white/85 leading-snug">
                          {p.caption || "Sem legenda."}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => moderatePost(p.id, "approved")}
                        className="bg-breakr-lime text-black hover:bg-white py-2.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
                      >
                        <Check className="w-4 h-4" /> APROVAR E PUBLICAR
                      </button>
                      <button
                        onClick={() => moderatePost(p.id, "rejected")}
                        className="border border-breakr-red text-breakr-red hover:bg-breakr-red hover:text-white py-2.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
                      >
                        <X className="w-4 h-4" /> REPROVAR
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-breakr-card border border-white/15 p-5 space-y-4">
            <h2 className="font-sans font-black text-[18px] uppercase tracking-tight">
              PUBLICAÇÕES NO AR ({approvedPosts.length})
            </h2>
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {approvedPosts.map((p) => (
                <div
                  key={p.id}
                  className="bg-black border border-white/15 p-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => setExpandedPost(p)}
                      className="relative w-14 h-14 overflow-hidden shrink-0 border border-white/20 group"
                      title="Ampliar imagem"
                    >
                      <img
                        src={p.imageUrl}
                        alt={p.username}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                    </button>
                    <div className="truncate">
                      <div className="text-[13px] font-bold truncate">
                        @{p.username}
                      </div>
                      <div className="text-[11px] text-white/60">
                        {p.likes} votos •{" "}
                        {p.universe === "quebre" ? "Quebre" : "Arte"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedPost(p)}
                      className="px-2.5 py-2 border border-white/20 hover:border-breakr-lime text-[11px] font-bold uppercase flex items-center gap-1 transition"
                      title="Ver maior"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deletePost(p.id)}
                      className="px-3 py-2 border border-white/15 hover:border-breakr-red hover:text-breakr-red text-[11px] font-bold uppercase flex items-center gap-1 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ABA 2: GESTÃO DE CICLOS E ARTES VENCEDORAS */}
      {tab === "cycles" && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-breakr-concrete text-black border-2 border-black p-6 space-y-5 self-start">
            <h2 className="font-sans font-black text-[19px] uppercase tracking-tight">
              CICLO EM ANDAMENTO & TOP 3 ATUAL
            </h2>

            {activeCycle ? (
              <>
                <div className="bg-white border border-black/20 p-4 space-y-1 text-[13px]">
                  <div className="font-extrabold text-[15px]">
                    {activeCycle.title}
                  </div>
                  <div>
                    Encerramento previsto:{" "}
                    <strong>
                      {new Date(activeCycle.endsAt).toLocaleDateString("pt-BR")}
                    </strong>
                  </div>
                </div>

                <div>
                  <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-black/75 mb-2">
                    LÍDERES DO MOMENTO (COPIE O E-MAIL PARA ENVIAR O CUPOM):
                  </h3>
                  <div className="space-y-2">
                    {currentLeaders.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-black/15 p-2.5 flex items-center justify-between gap-2 text-[12px]"
                      >
                        <div className="truncate">
                          <span className="font-black">
                            {item.rank}º ({item.universeLabel}):
                          </span>{" "}
                          <strong>@{item.username}</strong> • {item.likes} votos
                          <div className="text-[11px] text-black/65 truncate">
                            {item.email}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(item.email);
                            notify(`E-mail de @${item.username} copiado!`);
                          }}
                          className="bg-black text-white px-2.5 py-1.5 text-[10px] font-extrabold uppercase flex items-center gap-1 shrink-0"
                        >
                          <Copy className="w-3 h-3" /> E-mail
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={closeActiveCycleAndArchive}
                  className="w-full bg-breakr-red text-white hover:bg-black py-3.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition"
                >
                  <Lock className="w-4 h-4" /> TRAVAR RANKING E ENCERRAR CICLO ATUAL
                </button>
              </>
            ) : (
              <div className="bg-white border border-black/20 p-6 text-center text-[13px] font-semibold">
                Não há ciclo ativo no momento. Inicie o próximo ciclo ao lado!
              </div>
            )}
          </div>

          <div className="space-y-6">
            <form
              onSubmit={handleStartCycle}
              className="bg-breakr-card border border-white/15 p-6 space-y-4"
            >
              <h2 className="font-sans font-black text-[18px] uppercase tracking-tight">
                INICIAR NOVO CICLO DE COMPETIÇÃO
              </h2>

              <div className="grid sm:grid-cols-[1fr_140px] gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1">
                    NOME DO CICLO
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ex: Ciclo #03 — Nova Coleção"
                    className="w-full bg-black border border-white/20 px-3 py-2.5 text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1">
                    DURAÇÃO (DIAS)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={newDays}
                    onChange={(e) => setNewDays(Number(e.target.value))}
                    className="w-full bg-black border border-white/20 px-3 py-2.5 text-[13px] font-bold"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-breakr-lime mb-1">
                    BENEFÍCIO 1º LUGAR
                  </label>
                  <input
                    type="text"
                    value={newPrize1}
                    onChange={(e) => setNewPrize1(e.target.value)}
                    className="w-full bg-black border border-white/20 px-3 py-2 text-[12px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-white/80 mb-1">
                    BENEFÍCIO 2º LUGAR
                  </label>
                  <input
                    type="text"
                    value={newPrize2}
                    onChange={(e) => setNewPrize2(e.target.value)}
                    className="w-full bg-black border border-white/20 px-3 py-2 text-[12px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-white/80 mb-1">
                    BENEFÍCIO 3º LUGAR
                  </label>
                  <input
                    type="text"
                    value={newPrize3}
                    onChange={(e) => setNewPrize3(e.target.value)}
                    className="w-full bg-black border border-white/20 px-3 py-2 text-[12px]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-breakr-lime text-black hover:bg-white py-3.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition"
              >
                <Play className="w-4 h-4" /> INICIAR NOVO CICLO AGORA
              </button>
            </form>

            {/* Todas as Artes Vencedoras da Aba 2 de todos os ciclos */}
            <div className="bg-breakr-card border border-white/15 p-5 space-y-3">
              <h3 className="font-sans font-black text-[17px] uppercase tracking-tight">
                VINCULAR CAMISETAS PRODUZIDAS (ARTES DO HALL DA FAMA)
              </h3>
              <p className="text-[12px] text-white/75">
                Vincule o link da Nuvemshop em quantas artes quiser de qualquer
                ciclo (inclusive 2º ou 3º lugar caso a marca estampe mais de uma!):
              </p>

              {winningArtworks.length === 0 ? (
                <p className="text-[12px] text-white/45">
                  Nenhuma arte encerrada no Hall da Fama ainda.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {winningArtworks.map((h) => (
                    <div
                      key={h.id}
                      className="bg-black border border-white/15 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-[12px]">
                        <span className="font-bold">
                          Ciclo #{String(h.cycleNumber).padStart(2, "0")} •{" "}
                          {h.rank}º Lugar — @{h.username}
                        </span>
                        <span className="text-[11px] text-white/55">
                          {h.userEmail}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          defaultValue={h.storeProductUrl || ""}
                          onChange={(e) =>
                            setHofLinks({ ...hofLinks, [h.id]: e.target.value })
                          }
                          placeholder="https://www.breakrstore.com.br/produtos/..."
                          className="flex-1 bg-breakr-card border border-white/20 px-2.5 py-1.5 text-[12px]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateHallStoreLink(
                              h.id,
                              hofLinks[h.id] ?? h.storeProductUrl ?? ""
                            )
                          }
                          className="bg-breakr-lime text-black hover:bg-white px-3.5 py-1.5 text-[11px] font-extrabold uppercase transition"
                        >
                          Salvar Link
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ABA 3: VISUALIZAÇÃO DE TODOS OS PERFIS */}
      {tab === "users" && (
        <div className="bg-breakr-card border border-white/15 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-sans font-black text-[18px] uppercase tracking-tight">
              TODOS OS PERFIS CADASTRADOS ({profiles.length})
            </h2>
            <div className="relative w-full sm:w-[300px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Buscar @username ou e-mail..."
                className="w-full bg-black border border-white/20 pl-9 pr-3 py-2 text-[12px]"
              />
            </div>
          </div>

          <div className="space-y-2">
            {filteredProfiles.map((user) => (
              <div
                key={user.id}
                className="bg-black border border-white/10 p-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={user.avatarUrl}
                    alt={user.username}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div className="truncate">
                    <div className="text-[13px] font-bold flex items-center gap-2">
                      <span>@{user.username}</span>
                      {user.marketingOptIn && (
                        <span className="bg-breakr-lime/15 text-breakr-lime px-1.5 py-0.5 text-[9px] uppercase">
                          Aceita Cupons
                        </span>
                      )}
                      {user.isBlocked && (
                        <span className="bg-breakr-red text-white px-1.5 py-0.5 text-[9px] uppercase">
                          Bloqueado
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-white/55">{user.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(user.email);
                      notify(`E-mail de @${user.username} copiado!`);
                    }}
                    className="border border-white/20 px-3 py-1.5 text-[11px] font-bold uppercase flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Copiar E-mail
                  </button>

                  {user.role !== "admin" && (
                    <button
                      onClick={() => toggleBlockUser(user.id)}
                      className={`px-3 py-1.5 border text-[11px] font-bold uppercase flex items-center gap-1 transition ${
                        user.isBlocked
                          ? "border-breakr-lime text-breakr-lime"
                          : "border-white/20 hover:border-breakr-red hover:text-breakr-red"
                      }`}
                    >
                      <Ban className="w-3 h-3" />
                      {user.isBlocked ? "Desbloquear" : "Bloquear"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ABA 4: FALE CONOSCO E CNPJ INSTITUCIONAL */}
      {tab === "inbox" && (
        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6">
          <div className="bg-breakr-card border border-white/15 p-5 space-y-4">
            <h2 className="font-sans font-black text-[18px] uppercase tracking-tight">
              MENSAGENS DO FALE CONOSCO & DENÚNCIAS
            </h2>
            {messages.length === 0 ? (
              <p className="text-[13px] text-white/55">
                Nenhuma mensagem recebida.
              </p>
            ) : (
              <div className="space-y-3">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-4 border ${
                      m.resolved
                        ? "bg-black/40 border-white/10 opacity-65"
                        : "bg-black border-white/20"
                    } space-y-2`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                          m.type === "report"
                            ? "bg-breakr-red text-white"
                            : "bg-breakr-lime text-black"
                        }`}
                      >
                        {m.type === "report" ? "DENÚNCIA" : "FALE CONOSCO"}
                      </span>
                      <span className="text-[11px] text-white/45">
                        {m.createdAt}
                      </span>
                    </div>

                    <div className="font-bold text-[14px]">{m.subject}</div>
                    <p className="text-[13px] text-white/80">{m.message}</p>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60 border-t border-white/10">
                      <span>
                        De: <strong className="text-white">{m.senderName}</strong> (
                        {m.senderEmail})
                      </span>
                      <button
                        onClick={() => toggleResolveMessage(m.id)}
                        className="underline text-breakr-lime font-bold uppercase"
                      >
                        {m.resolved ? "Reabrir" : "Marcar como Resolvido"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-breakr-concrete text-black border-2 border-black p-6 self-start space-y-4">
            <h2 className="font-sans font-black text-[18px] uppercase tracking-tight">
              DADOS INSTITUCIONAIS (RODAPÉ)
            </h2>
            <p className="text-[12px] text-black/75">
              CNPJ e identificação empresarial exibidos no rodapé e nos Termos:
            </p>
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1">
                CNPJ / IDENTIFICAÇÃO BREAKR
              </label>
              <input
                type="text"
                value={cnpjInput}
                onChange={(e) => setCnpjInput(e.target.value)}
                placeholder="CNPJ: 61.635.212/0001-30"
                className="w-full bg-white border-2 border-black px-3 py-2.5 text-[13px] font-semibold"
              />
            </div>
            <button
              onClick={() => updateCompanyCnpj(cnpjInput)}
              className="w-full bg-black text-breakr-lime hover:bg-breakr-lime hover:text-black border-2 border-black py-3 text-[12px] font-extrabold uppercase tracking-wider transition"
            >
              SALVAR NO SITE
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE INSPEÇÃO DE IMAGEM EXPANDIDA PARA O GESTOR */}
      {expandedPost && (
        <div
          className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-[860px] bg-breakr-card border-2 border-white/25 text-white overflow-hidden">
            <div className="p-4 border-b border-white/15 flex items-center justify-between gap-3 bg-black">
              <div>
                <span
                  className={`inline-block px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider mr-2 ${
                    expandedPost.universe === "quebre"
                      ? "bg-breakr-lime text-black"
                      : "bg-breakr-red text-white"
                  }`}
                >
                  {expandedPost.universe === "quebre"
                    ? "01. Não Poste, Quebre"
                    : "02. Sua Arte na Breakr"}
                </span>
                <strong className="text-[14px]">@{expandedPost.username}</strong>
              </div>
              <button
                type="button"
                onClick={() => setExpandedPost(null)}
                className="w-9 h-9 grid place-items-center border border-white/25 hover:bg-white hover:text-black transition"
                aria-label="Fechar imagem ampliada"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-black grid place-items-center p-2 max-h-[72vh] overflow-auto">
              <img
                src={expandedPost.imageUrl}
                alt={expandedPost.caption || expandedPost.username}
                className="max-h-[68vh] w-auto object-contain"
              />
            </div>

            <div className="p-4 bg-[#121217] border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-[13px] text-white/85">
                {expandedPost.caption || "Publicação sem legenda."}
              </p>

              {expandedPost.status === "pending" ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      moderatePost(expandedPost.id, "approved");
                      setExpandedPost(null);
                    }}
                    className="bg-breakr-lime text-black hover:bg-white px-5 py-2.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 transition"
                  >
                    <Check className="w-4 h-4" /> Aprovar Post
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      moderatePost(expandedPost.id, "rejected");
                      setExpandedPost(null);
                    }}
                    className="border border-breakr-red text-breakr-red hover:bg-breakr-red hover:text-white px-4 py-2.5 text-[12px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 transition"
                  >
                    <X className="w-4 h-4" /> Reprovar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setExpandedPost(null)}
                  className="bg-white text-black px-5 py-2 text-[12px] font-extrabold uppercase shrink-0"
                >
                  Fechar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
