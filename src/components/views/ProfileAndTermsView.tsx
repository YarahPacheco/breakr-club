"use client";

import React, { useRef, useState } from "react";
import {
  Clock,
  Edit3,
  ExternalLink,
  Heart,
  Link2,
  Maximize2,
  Share2,
  Shield,
  Trash2,
  Upload,
} from "lucide-react";
import { useBreakr } from "@/context/BreakrContext";
import { compressImageToWebP } from "@/lib/imageCompression";

export function ProfileView() {
  const {
    profiles,
    currentUser,
    selectedProfileUsername,
    posts,
    setSelectedPostId,
    updateOwnProfile,
    deleteOwnAccount,
    deletePost,
    shareContent,
    openImageZoom,
    setView,
  } = useBreakr();

  const targetUsername =
    selectedProfileUsername || currentUser?.username || profiles[0]?.username;

  const profile =
    profiles.find(
      (p) => p.username.toLowerCase() === targetUsername?.toLowerCase()
    ) || currentUser;

  const isOwner = Boolean(
    currentUser && profile && currentUser.id === profile.id
  );

  const [editing, setEditing] = useState(false);
  const [editUsername, setEditUsername] = useState(profile?.username || "");
  const [editBio, setEditBio] = useState(profile?.bio || "");
  const [editSocialUrl, setEditSocialUrl] = useState(profile?.socialUrl || "");
  const [editAvatar, setEditAvatar] = useState(profile?.avatarUrl || "");
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  if (!profile) {
    return (
      <div className="pt-12 text-center">
        <p className="font-bold text-[16px]">Perfil não encontrado.</p>
        <button
          onClick={() => setView("home")}
          className="mt-4 bg-breakr-lime text-black px-5 py-2.5 text-[12px] font-extrabold uppercase"
        >
          Voltar ao Início
        </button>
      </div>
    );
  }

  const userPosts = posts.filter(
    (p) =>
      p.userId === profile.id &&
      (p.status === "approved" || (isOwner && p.status === "pending"))
  );

  const totalVotes = userPosts
    .filter((p) => p.status === "approved")
    .reduce((acc, p) => acc + p.likes, 0);

  const profileShareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}?u=${profile.username}`
      : `https://club.breakrstore.com.br/?u=${profile.username}`;

  const startEditing = () => {
    setEditUsername(profile.username);
    setEditBio(profile.bio);
    setEditSocialUrl(profile.socialUrl);
    setEditAvatar(profile.avatarUrl);
    setEditError(null);
    setEditing(true);
  };

  const handleAvatarUpload = async (file?: File) => {
    if (!file) return;
    try {
      const res = await compressImageToWebP(file, 400, 0.85);
      setEditAvatar(res.dataUrl);
    } catch {
      setEditError("Erro ao processar foto de perfil.");
    }
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateOwnProfile({
      username: editUsername,
      bio: editBio,
      socialUrl: editSocialUrl,
      avatarUrl: editAvatar,
    });
    if (!res.ok) {
      setEditError(res.error || "Erro ao atualizar perfil.");
      return;
    }
    setEditing(false);
  };

  return (
    <div className="pt-8 max-w-[1120px] mx-auto space-y-8">
      {/* Cabeçalho do Perfil */}
      <div className="bg-breakr-card border-2 border-white/15 p-6 md:p-8 grid md:grid-cols-[130px_1fr_auto] gap-6 items-start">
        <div className="w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-2 border-breakr-lime bg-black">
          <img
            src={profile.avatarUrl}
            alt={profile.username}
            className="w-full h-full object-cover"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-[32px] md:text-[44px] leading-none">
              @{profile.username}
            </h1>
            {profile.role === "admin" && (
              <span className="bg-breakr-red text-white px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest">
                EQUIPE BREAKR
              </span>
            )}
          </div>

          <p className="mt-3 text-[14px] text-white/80 max-w-[56ch] leading-relaxed">
            {profile.bio || "Membro da comunidade Breakr Club."}
          </p>

          {profile.socialUrl && (
            <a
              href={profile.socialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-bold text-breakr-lime underline hover:text-white"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>{profile.socialUrl.replace(/^https?:\/\//i, "")}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <div className="bg-black border border-white/15 px-4 py-2.5">
              <span className="font-display text-[24px] leading-none block">
                {userPosts.filter((p) => p.status === "approved").length}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-white/50">
                Publicações
              </span>
            </div>
            <div className="bg-black border border-white/15 px-4 py-2.5">
              <span className="font-display text-[24px] leading-none text-breakr-lime block">
                {totalVotes}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-white/50">
                Votos Recebidos
              </span>
            </div>
          </div>
        </div>

        {/* Compartilhar Perfil e Editar */}
        <div className="space-y-2.5 w-full md:w-auto">
          <button
            onClick={() =>
              shareContent({
                title: `Perfil de @${profile.username} na Breakr Club`,
                text: `Confira e vote nas publicações de @${profile.username} na comunidade Breakr:`,
                url: profileShareUrl,
              })
            }
            className="w-full bg-breakr-concrete text-black hover:bg-breakr-lime px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
          >
            <Share2 className="w-3.5 h-3.5" /> Compartilhar Perfil
          </button>

          {isOwner && !editing && (
            <button
              onClick={startEditing}
              className="w-full border border-white/25 hover:border-breakr-lime px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-widest flex items-center justify-center gap-1.5 transition"
            >
              <Edit3 className="w-3.5 h-3.5" /> Editar Meu Perfil
            </button>
          )}
        </div>
      </div>

      {/* Formulário de Edição (Bio + Link Rede Social + Privacidade LGPD) */}
      {isOwner && editing && (
        <form
          onSubmit={saveEdit}
          className="bg-breakr-concrete text-black border-2 border-black p-6 md:p-8 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-black/15 pb-3">
            <h2 className="font-display text-[26px] uppercase leading-none">
              EDITAR MEU PERFIL & REDE SOCIAL
            </h2>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-[12px] font-extrabold uppercase underline"
            >
              Cancelar
            </button>
          </div>

          {editError && (
            <div className="bg-breakr-red text-white px-4 py-2.5 text-[12px] font-bold">
              {editError}
            </div>
          )}

          <div className="flex items-center gap-4">
            <img
              src={editAvatar}
              alt="Foto atual"
              className="w-16 h-16 rounded-full object-cover border-2 border-black"
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="bg-black text-white px-4 py-2 text-[11px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" /> Alterar Foto
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-widest mb-1">
                MEU @USERNAME *
              </label>
              <input
                type="text"
                required
                value={editUsername}
                onChange={(e) =>
                  setEditUsername(
                    e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, "")
                  )
                }
                maxLength={24}
                className="w-full bg-white border-2 border-black px-3.5 py-2.5 text-[14px] font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-widest mb-1">
                LINK DE REDE SOCIAL / PORTFÓLIO (OPCIONAL)
              </label>
              <input
                type="text"
                value={editSocialUrl}
                onChange={(e) => setEditSocialUrl(e.target.value)}
                placeholder="Ex: https://seu-link-ou-rede.com"
                className="w-full bg-white border-2 border-black px-3.5 py-2.5 text-[13px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-widest mb-1">
              BIO (OPCIONAL — ATÉ 180 CARACTERES)
            </label>
            <textarea
              rows={3}
              value={editBio}
              onChange={(e) => setEditBio(e.target.value.slice(0, 180))}
              placeholder="Fale um pouco sobre você, seu estilo ou sua arte..."
              className="w-full bg-white border-2 border-black p-3 text-[13px] resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-black/15">
            <button
              type="submit"
              className="bg-black text-breakr-lime hover:bg-breakr-lime hover:text-black border-2 border-black px-6 py-3 text-[12px] font-extrabold uppercase tracking-widest transition"
            >
              SALVAR ALTERAÇÕES
            </button>

            {!confirmDeleteAccount ? (
              <button
                type="button"
                onClick={() => setConfirmDeleteAccount(true)}
                className="text-[11px] font-bold text-breakr-red underline uppercase"
              >
                Excluir minha conta e dados pessoais (LGPD)
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-red-50 border border-breakr-red p-2">
                <span className="text-[11px] font-bold text-black">
                  Confirmar exclusão definitiva?
                </span>
                <button
                  type="button"
                  onClick={deleteOwnAccount}
                  className="bg-breakr-red text-white px-3 py-1 text-[11px] font-extrabold uppercase"
                >
                  Sim, Excluir Tudo
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteAccount(false)}
                  className="px-2 py-1 text-[11px] font-bold underline"
                >
                  Não
                </button>
              </div>
            )}
          </div>
        </form>
      )}

      {/* Galeria de Posts do Usuário */}
      <section className="space-y-4">
        <h2 className="font-display text-[24px] uppercase">
          PUBLICAÇÕES DE @{profile.username}
        </h2>

        {userPosts.length === 0 ? (
          <div className="bg-breakr-card border border-dashed border-white/20 p-10 text-center text-white/50 text-[13px]">
            Nenhuma publicação registrada até o momento.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {userPosts.map((post) => (
              <div
                key={post.id}
                className="bg-breakr-card border border-white/15 overflow-hidden group relative"
              >
                <div
                  onClick={() => setSelectedPostId(post.id)}
                  className="aspect-square bg-black overflow-hidden cursor-pointer relative"
                >
                  <img
                    src={post.imageUrl}
                    alt={post.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openImageZoom({
                        url: post.imageUrl,
                        username: post.username,
                        caption: post.caption,
                      });
                    }}
                    className="absolute top-2 right-2 bg-black/80 hover:bg-breakr-lime hover:text-black border border-white/25 text-white w-8 h-8 grid place-items-center transition"
                    title="Expandir imagem em tela cheia"
                    aria-label="Expandir imagem em tela cheia"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  {post.status === "pending" && (
                    <span className="absolute top-2 left-2 bg-amber-400 text-black px-2.5 py-0.5 text-[10px] font-extrabold uppercase inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Aguardando Aprovação
                    </span>
                  )}
                </div>
                <div className="p-3 flex items-center justify-between text-[12px]">
                  <span className="font-bold inline-flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-breakr-lime" /> {post.likes} votos
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider text-white/50">
                      {post.universe === "quebre" ? "Quebre" : "Arte"}
                    </span>
                    {isOwner && (
                      <button
                        onClick={() => deletePost(post.id)}
                        className="text-white/45 hover:text-breakr-red transition"
                        title="Excluir minha publicação"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function TermsView() {
  const { setView, companyCnpj } = useBreakr();

  return (
    <div className="pt-8 max-w-[860px] mx-auto">
      <div className="bg-breakr-concrete text-black border-2 border-black p-6 md:p-10 space-y-6">
        <div className="inline-flex items-center gap-1.5 bg-black text-breakr-lime px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.22em]">
          <Shield className="w-3.5 h-3.5" /> TRANSPARÊNCIA JURÍDICA & LGPD
        </div>

        <h1 className="font-display text-[36px] md:text-[48px] uppercase leading-[0.92]">
          TERMOS DE USO, DIREITOS AUTORAIS E PRIVACIDADE (LGPD)
        </h1>

        <div className="space-y-5 text-[14px] leading-relaxed text-black/85">
          <div>
            <h2 className="font-extrabold uppercase text-black text-[15px]">
              1. Minimização de Dados e Privacidade (Lei nº 13.709/2018 — LGPD)
            </h2>
            <p className="mt-1">
              Em conformidade com o Princípio da Necessidade (Art. 6º, III da
              LGPD), a comunidade <strong>Breakr Club</strong> coleta apenas os
              dados estritamente essenciais para funcionamento dos ciclos de
              votação: <strong>endereço de e-mail</strong> e{" "}
              <strong>identificador público (@username)</strong>, além de bio e
              link externo caso o próprio titular deseje informar opcionalmente.
            </p>
          </div>

          <div>
            <h2 className="font-extrabold uppercase text-black text-[15px]">
              2. Finalidade do E-mail e Direitos do Titular (Art. 18 da LGPD)
            </h2>
            <p className="mt-1">
              Seu e-mail nunca é exibido publicamente. Ele é utilizado
              exclusivamente para autenticação de conta e envio de cupons ou
              comunicados de premiação caso você vença um ciclo (ou comunicações
              promocionais apenas mediante consentimento opcional específico).
              Você pode editar ou <strong>excluir integralmente sua conta e
              publicações a qualquer momento</strong> diretamente em seu Perfil.
            </p>
          </div>

          <div>
            <h2 className="font-extrabold uppercase text-black text-[15px]">
              3. Autoria Original e Licença de Exibição (&ldquo;Sua Arte na Breakr&rdquo;)
            </h2>
            <p className="mt-1">
              Ao publicar na comunidade, o participante declara ser o legítimo
              autor da fotografia ou criação artística enviada, isentando a
              Breakr de reivindicações por plágio ou uso indevido de marcas
              registradas de terceiros. O autor concede à Breakr licença
              não-exclusiva e gratuita para exibição da imagem na plataforma e
              redes oficiais com o devido crédito ao seu <code>@username</code>.
              Caso uma arte vencedora seja selecionada para produção física de
              camiseta, a gestão Breakr entrará em contato pelo e-mail
              cadastrado para alinhamento e entrega da premiação oficial.
            </p>
          </div>

          <div>
            <h2 className="font-extrabold uppercase text-black text-[15px]">
              4. Segurança, Moderação e Conduta (&ldquo;Não Poste, Quebre&rdquo;)
            </h2>
            <p className="mt-1">
              A Breakr valoriza o esporte urbano e a cultura de rua saudável,
              não incentivando atos ilegais, vandalismo ou práticas que coloquem
              a integridade física em risco. Todas as publicações passam por
              moderação prévia antes de irem ao ar. Conteúdos ofensivos,
              ilícitos, discriminatórios ou manipulados por automação/bots serão
              reprovados ou removidos.
            </p>
          </div>

          <div>
            <h2 className="font-extrabold uppercase text-black text-[15px]">
              5. Regras dos Ciclos e Premiações
            </h2>
            <p className="mt-1">
              Cada usuário pode publicar até 1 imagem por aba em cada ciclo
              ativo e registrar até 1 curtida (voto) por publicação, podendo
              apoiar quantos participantes diferentes desejar. Ao término do
              cronômetro e encerramento pelo gestor, os 3 primeiros colocados de
              cada aba têm seu resultado congelado no Hall da Fama e recebem
              seus respectivos benefícios pelo e-mail cadastrado.
            </p>
          </div>

          <div className="pt-3 border-t border-black/15 text-[12px] text-black/65">
            Responsável Institucional: <strong>Breakr Store</strong> ({companyCnpj}).
          </div>
        </div>

        <button
          onClick={() => setView("home")}
          className="bg-black text-white hover:bg-breakr-lime hover:text-black px-6 py-3 text-[12px] font-extrabold uppercase tracking-widest transition"
        >
          ← VOLTAR PARA A COMUNIDADE
        </button>
      </div>
    </div>
  );
}
