"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  AppView,
  ContactMessage,
  Cycle,
  HallOfFameEntry,
  Post,
  PostStatus,
  StoreClickEvent,
  Universe,
  UserProfile,
} from "@/types/database";
import {
  INITIAL_CYCLES,
  INITIAL_HALL_OF_FAME,
  INITIAL_MESSAGES,
  INITIAL_POSTS,
  INITIAL_PROFILES,
  INITIAL_STORE_CLICKS,
} from "@/lib/initialData";
import {
  ADMIN_EMAILS,
  buildStoreUtmUrl,
  DEFAULT_COMPANY_CNPJ,
  isSupabaseConfigured,
  supabase,
} from "@/lib/supabase";

interface NewCycleInput {
  title: string;
  durationDays: number;
  prizeFirst: string;
  prizeSecond: string;
  prizeThird: string;
}

interface RegisterInput {
  email: string;
  username: string;
  password: string;
  marketingOptIn: boolean;
  termsAccepted: boolean;
}

export interface SharePayload {
  title: string;
  text: string;
  url: string;
}

interface BreakrContextValue {
  view: AppView;
  setView: (v: AppView) => void;
  profiles: UserProfile[];
  currentUser: UserProfile | null;
  cycles: Cycle[];
  activeCycle: Cycle | null;
  posts: Post[];
  hallOfFame: HallOfFameEntry[];
  messages: ContactMessage[];
  storeClicks: StoreClickEvent[];
  companyCnpj: string;
  updateCompanyCnpj: (cnpj: string) => void;

  selectedProfileUsername: string | null;
  openProfile: (username: string) => void;
  selectedPost: Post | null;
  setSelectedPostId: (id: string | null) => void;
  authModalOpen: boolean;
  authModalReason: string;
  openAuthModal: (reason?: string) => void;
  closeAuthModal: () => void;
  createModalOpen: boolean;
  createModalUniverse: Universe;
  openCreateModal: (universe?: Universe) => void;
  closeCreateModal: () => void;
  contactModalOpen: boolean;
  contactInitialType: "contact" | "report";
  contactTargetPostId?: string;
  openContactModal: (type?: "contact" | "report", targetPostId?: string) => void;
  closeContactModal: () => void;

  sharePayload: SharePayload | null;
  shareContent: (payload: SharePayload) => Promise<void>;
  closeShareSheet: () => void;

  toast: string | null;
  notify: (msg: string) => void;

  registerUser: (input: RegisterInput) => Promise<{ ok: boolean; error?: string }>;
  loginUser: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  requestPasswordRecovery: (
    email: string
  ) => Promise<{ ok: boolean; devCode?: string; message?: string; error?: string }>;
  confirmPasswordRecovery: (
    email: string,
    code: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
  isSupabaseRecoverySession: boolean;
  completeSupabaseNewPassword: (
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
  switchDemoRole: (mode: "visitor" | "member" | "admin") => void;
  logout: () => void;
  updateOwnProfile: (data: {
    username: string;
    bio: string;
    socialUrl: string;
    avatarUrl: string;
  }) => { ok: boolean; error?: string };
  deleteOwnAccount: () => void;

  toggleLike: (postId: string) => void;
  createPost: (data: {
    universe: Universe;
    imageUrl: string;
    caption: string;
    rightsAccepted: boolean;
  }) => { ok: boolean; error?: string };
  deletePost: (postId: string) => void;
  canUserPostInUniverse: (universe: Universe) => { allowed: boolean; reason?: string };

  moderatePost: (postId: string, status: PostStatus) => void;
  toggleBlockUser: (userId: string) => void;
  closeActiveCycleAndArchive: () => void;
  startNewCycle: (input: NewCycleInput) => void;
  updateHallStoreLink: (hofId: string, storeUrl: string) => void;
  submitContactOrReport: (data: {
    type: "contact" | "report";
    senderName: string;
    senderEmail: string;
    subject: string;
    message: string;
    targetPostId?: string;
  }) => void;
  toggleResolveMessage: (id: string) => void;

  openOfficialStore: (source: string, customUrl?: string) => void;
}

const BreakrContext = createContext<BreakrContextValue | null>(null);

const STORAGE_KEY = "breakr_club_mvp_v3";

export function BreakrProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<AppView>("home");
  const [profiles, setProfiles] = useState<UserProfile[]>(INITIAL_PROFILES);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [cycles, setCycles] = useState<Cycle[]>(INITIAL_CYCLES);
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [hallOfFame, setHallOfFame] = useState<HallOfFameEntry[]>(INITIAL_HALL_OF_FAME);
  const [messages, setMessages] = useState<ContactMessage[]>(INITIAL_MESSAGES);
  const [storeClicks, setStoreClicks] = useState<StoreClickEvent[]>(INITIAL_STORE_CLICKS);
  const [companyCnpj, setCompanyCnpj] = useState<string>(DEFAULT_COMPANY_CNPJ);
  const [hydrated, setHydrated] = useState(false);

  const [selectedProfileUsername, setSelectedProfileUsername] = useState<string | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState("");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createModalUniverse, setCreateModalUniverse] = useState<Universe>("quebre");
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [contactInitialType, setContactInitialType] = useState<"contact" | "report">("contact");
  const [contactTargetPostId, setContactTargetPostId] = useState<string | undefined>(undefined);
  const [sharePayload, setSharePayload] = useState<SharePayload | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pendingRecoveryCodes, setPendingRecoveryCodes] = useState<
    Record<string, string>
  >({});
  const [isSupabaseRecoverySession, setIsSupabaseRecoverySession] =
    useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.profiles)) setProfiles(parsed.profiles);
        if (parsed.currentUserId !== undefined) setCurrentUserId(parsed.currentUserId);
        if (Array.isArray(parsed.cycles)) setCycles(parsed.cycles);
        if (Array.isArray(parsed.posts)) setPosts(parsed.posts);
        if (Array.isArray(parsed.hallOfFame)) setHallOfFame(parsed.hallOfFame);
        if (Array.isArray(parsed.messages)) setMessages(parsed.messages);
        if (Array.isArray(parsed.storeClicks)) setStoreClicks(parsed.storeClicks);
        if (parsed.companyCnpj) setCompanyCnpj(parsed.companyCnpj);
      }
    } catch {
      // Ignora cache inválido
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const sharedPost = params.get("post");
      const sharedUser = params.get("u");
      if (sharedPost) {
        setSelectedPostId(sharedPost);
      } else if (sharedUser) {
        setSelectedProfileUsername(sharedUser.replace(/^@/, ""));
        setView("profile");
      }
    }
    setHydrated(true);

    // Escuta o link oficial criptografado de recuperação de senha enviado por e-mail pelo Supabase
    if (isSupabaseConfigured && supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange((event) => {
        if (event === "PASSWORD_RECOVERY") {
          setIsSupabaseRecoverySession(true);
          setAuthModalOpen(true);
        }
      });
      return () => {
        listener.subscription.unsubscribe();
      };
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profiles,
          currentUserId,
          cycles,
          posts,
          hallOfFame,
          messages,
          storeClicks,
          companyCnpj,
        })
      );
    } catch {
      // Limite de armazenamento local
    }
  }, [
    hydrated,
    profiles,
    currentUserId,
    cycles,
    posts,
    hallOfFame,
    messages,
    storeClicks,
    companyCnpj,
  ]);

  const currentUser = useMemo(
    () => profiles.find((p) => p.id === currentUserId) || null,
    [profiles, currentUserId]
  );

  const activeCycle = useMemo(
    () => cycles.find((c) => c.status === "active") || null,
    [cycles]
  );

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) || null,
    [posts, selectedPostId]
  );

  const openAuthModal = (reason = "Entre na sua conta ou crie seu @ rápido para interagir.") => {
    setAuthModalReason(reason);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => setAuthModalOpen(false);

  const openProfile = (username: string) => {
    setSelectedProfileUsername(username.replace(/^@/, ""));
    setSelectedPostId(null);
    setView("profile");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const openCreateModal = (universe: Universe = "quebre") => {
    if (!currentUser) {
      openAuthModal("Crie seu @ em segundos para publicar na competição!");
      return;
    }
    if (currentUser.isBlocked) {
      notify("Sua conta está temporariamente suspensa pela moderação.");
      return;
    }
    setCreateModalUniverse(universe);
    setCreateModalOpen(true);
  };

  const closeCreateModal = () => setCreateModalOpen(false);

  const openContactModal = (
    type: "contact" | "report" = "contact",
    targetPostId?: string
  ) => {
    setContactInitialType(type);
    setContactTargetPostId(targetPostId);
    setContactModalOpen(true);
  };

  const closeContactModal = () => setContactModalOpen(false);

  // Aciona a gaveta nativa de aplicativos no celular (Web Share API) ou abre modal de opções
  const shareContent = async (payload: SharePayload) => {
    const isMobileDevice =
      typeof navigator !== "undefined" &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (
      isMobileDevice &&
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({
          title: payload.title,
          text: payload.text,
          url: payload.url,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }
    setSharePayload(payload);
  };

  const closeShareSheet = () => setSharePayload(null);

  const registerUser = async (
    input: RegisterInput
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanUser = input.username
      .trim()
      .toLowerCase()
      .replace(/^@/, "")
      .replace(/[^a-z0-9._]/g, "");

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return { ok: false, error: "Informe um e-mail válido." };
    }
    if (cleanUser.length < 3 || cleanUser.length > 24) {
      return {
        ok: false,
        error: "O @username deve ter entre 3 e 24 caracteres (letras, números, ponto ou _).",
      };
    }
    if (!input.password || input.password.length < 6) {
      return {
        ok: false,
        error: "Crie uma senha de no mínimo 6 caracteres para proteger sua conta.",
      };
    }
    if (!input.termsAccepted) {
      return {
        ok: false,
        error: "É necessário aceitar os Termos de Uso e Política de Privacidade (LGPD).",
      };
    }

    if (profiles.some((p) => p.username.toLowerCase() === cleanUser)) {
      return { ok: false, error: `O usuário @${cleanUser} já está em uso. Escolha outro!` };
    }
    if (profiles.some((p) => p.email.toLowerCase() === cleanEmail)) {
      return {
        ok: false,
        error: "Este e-mail já possui cadastro. Use a aba 'Já Tenho Conta' para entrar!",
      };
    }

    if (isSupabaseConfigured && supabase) {
      const { error: sbErr } = await supabase.auth.signUp({
        email: cleanEmail,
        password: input.password,
      });
      if (sbErr) {
        return { ok: false, error: sbErr.message };
      }
    }

    const nowIso = new Date().toISOString();
    const newProfile: UserProfile = {
      id: `user-${Date.now()}`,
      email: cleanEmail,
      username: cleanUser,
      password: input.password,
      avatarUrl: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
        cleanUser
      )}&backgroundColor=d2ff00&textColor=0e0e11`,
      bio: "Membro Breakr Club",
      socialUrl: "",
      role: ADMIN_EMAILS.includes(cleanEmail) ? "admin" : "member",
      isBlocked: false,
      marketingOptIn: input.marketingOptIn,
      termsAcceptedAt: nowIso,
      createdAt: nowIso,
    };

    setProfiles((prev) => [newProfile, ...prev]);
    setCurrentUserId(newProfile.id);
    setAuthModalOpen(false);
    notify(`Bem-vindo(a), @${newProfile.username}! Conta criada com sucesso.`);
    return { ok: true };
  };

  const loginUser = async (
    identifier: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const clean = identifier.trim().toLowerCase().replace(/^@/, "");
    if (!clean) {
      return { ok: false, error: "Informe seu e-mail ou @username cadastrado." };
    }
    if (!password) {
      return { ok: false, error: "Digite sua senha para entrar." };
    }

    const found = profiles.find(
      (p) => p.email.toLowerCase() === clean || p.username.toLowerCase() === clean
    );
    if (!found) {
      return {
        ok: false,
        error: "Conta não encontrada. Crie seu @ na aba 'Criar Meu @'!",
      };
    }

    if (isSupabaseConfigured && supabase) {
      const { error: sbErr } = await supabase.auth.signInWithPassword({
        email: found.email,
        password,
      });
      if (sbErr) {
        return { ok: false, error: "E-mail ou senha incorretos." };
      }
    } else {
      const expectedPassword = found.password || "123456";
      if (password !== expectedPassword) {
        return { ok: false, error: "Senha incorreta. Tente novamente!" };
      }
    }

    if (found.isBlocked) {
      return { ok: false, error: "Esta conta foi suspensa pela moderação." };
    }
    setCurrentUserId(found.id);
    setAuthModalOpen(false);
    notify(`Olá novamente, @${found.username}!`);
    return { ok: true };
  };

  // Etapa 1: Envia link/código secreto exclusivamente para a caixa de entrada do e-mail cadastrado
  const requestPasswordRecovery = async (
    email: string
  ): Promise<{ ok: boolean; devCode?: string; message?: string; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return { ok: false, error: "Informe um endereço de e-mail válido." };
    }

    if (isSupabaseConfigured && supabase) {
      const { error: sbErr } = await supabase.auth.resetPasswordForEmail(
        cleanEmail,
        {
          redirectTo:
            typeof window !== "undefined" ? window.location.origin : undefined,
        }
      );
      if (sbErr) {
        return { ok: false, error: sbErr.message };
      }
      return {
        ok: true,
        message:
          "Se este e-mail estiver cadastrado, enviamos um link exclusivo de confirmação para sua caixa de entrada.",
      };
    }

    // Modo de desenvolvimento local (antes de conectar o servidor de e-mail do Supabase no Passo 2)
    const found = profiles.find((p) => p.email.toLowerCase() === cleanEmail);
    if (!found) {
      return {
        ok: false,
        error: "Nenhuma conta encontrada com este e-mail.",
      };
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setPendingRecoveryCodes((prev) => ({ ...prev, [cleanEmail]: code }));
    return {
      ok: true,
      devCode: code,
      message:
        "Código de verificação de 6 dígitos enviado para o e-mail do titular.",
    };
  };

  // Etapa 2 (Modo Local): Valida o código secreto recebido no e-mail antes de permitir nova senha
  const confirmPasswordRecovery = async (
    email: string,
    code: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const expectedCode = pendingRecoveryCodes[cleanEmail];

    if (!expectedCode || code.trim() !== expectedCode) {
      return {
        ok: false,
        error: "Código de verificação inválido ou expirado.",
      };
    }
    if (!newPassword || newPassword.length < 6) {
      return {
        ok: false,
        error: "A nova senha deve ter no mínimo 6 caracteres.",
      };
    }

    const found = profiles.find((p) => p.email.toLowerCase() === cleanEmail);
    if (!found) {
      return { ok: false, error: "Conta não localizada." };
    }

    setProfiles((prev) =>
      prev.map((p) => (p.id === found.id ? { ...p, password: newPassword } : p))
    );
    setPendingRecoveryCodes((prev) => {
      const copy = { ...prev };
      delete copy[cleanEmail];
      return copy;
    });
    setCurrentUserId(found.id);
    setAuthModalOpen(false);
    notify(`Identidade confirmada! Senha redefinida para @${found.username}.`);
    return { ok: true };
  };

  // Etapa 2 (Produção Supabase): Só executa após o usuário clicar no link real recebido em seu e-mail
  const completeSupabaseNewPassword = async (
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!newPassword || newPassword.length < 6) {
      return { ok: false, error: "A nova senha deve ter no mínimo 6 caracteres." };
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        return { ok: false, error: error.message };
      }
      setIsSupabaseRecoverySession(false);
      setAuthModalOpen(false);
      notify("Nova senha salva com segurança!");
      return { ok: true };
    }
    return { ok: false, error: "Sessão de recuperação inválida." };
  };

  const switchDemoRole = (mode: "visitor" | "member" | "admin") => {
    if (mode === "visitor") {
      setCurrentUserId(null);
      if (view === "admin") setView("home");
      notify("Visualizando como Visitante (sem login)");
      return;
    }
    if (mode === "admin") {
      const admin = profiles.find((p) => p.role === "admin") || profiles[0];
      setCurrentUserId(admin.id);
      notify(`Modo Gestor ativo (@${admin.username})`);
      return;
    }
    const member = profiles.find((p) => p.role === "member" && !p.isBlocked);
    if (member) {
      setCurrentUserId(member.id);
      if (view === "admin") setView("home");
      notify(`Logado como Cliente (@${member.username})`);
    }
  };

  const logout = () => {
    setCurrentUserId(null);
    if (view === "admin") setView("home");
    notify("Você saiu da sua conta.");
  };

  const updateOwnProfile = (data: {
    username: string;
    bio: string;
    socialUrl: string;
    avatarUrl: string;
  }): { ok: boolean; error?: string } => {
    if (!currentUser) return { ok: false, error: "Faça login primeiro." };
    const cleanUser = data.username
      .trim()
      .toLowerCase()
      .replace(/^@/, "")
      .replace(/[^a-z0-9._]/g, "");

    if (cleanUser.length < 3 || cleanUser.length > 24) {
      return { ok: false, error: "O @ deve ter entre 3 e 24 caracteres válidos." };
    }
    if (
      profiles.some(
        (p) => p.id !== currentUser.id && p.username.toLowerCase() === cleanUser
      )
    ) {
      return { ok: false, error: `O @${cleanUser} já pertence a outra pessoa.` };
    }

    let cleanSocial = data.socialUrl.trim();
    if (cleanSocial && !/^https?:\/\//i.test(cleanSocial)) {
      cleanSocial = `https://${cleanSocial}`;
    }

    setProfiles((prev) =>
      prev.map((p) =>
        p.id === currentUser.id
          ? {
              ...p,
              username: cleanUser,
              bio: data.bio.slice(0, 180),
              socialUrl: cleanSocial.slice(0, 200),
              avatarUrl: data.avatarUrl || p.avatarUrl,
            }
          : p
      )
    );

    setPosts((prev) =>
      prev.map((post) =>
        post.userId === currentUser.id
          ? {
              ...post,
              username: cleanUser,
              userAvatar: data.avatarUrl || post.userAvatar,
            }
          : post
      )
    );

    setSelectedProfileUsername(cleanUser);
    notify("Perfil atualizado com sucesso!");
    return { ok: true };
  };

  const deleteOwnAccount = () => {
    if (!currentUser) return;
    const uid = currentUser.id;
    setPosts((prev) =>
      prev
        .filter((p) => p.userId !== uid)
        .map((p) =>
          p.likedByUserIds.includes(uid)
            ? {
                ...p,
                likes: Math.max(0, p.likes - 1),
                likedByUserIds: p.likedByUserIds.filter((id) => id !== uid),
              }
            : p
        )
    );
    setProfiles((prev) => prev.filter((p) => p.id !== uid));
    setCurrentUserId(null);
    setView("home");
    notify("Sua conta e seus dados pessoais foram excluídos conforme a LGPD.");
  };

  const toggleLike = (postId: string) => {
    if (!currentUser) {
      openAuthModal("Entre rapidinho para registrar seu voto neste post!");
      return;
    }
    if (currentUser.isBlocked) {
      notify("Conta bloqueada não pode votar.");
      return;
    }

    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const alreadyLiked = post.likedByUserIds.includes(currentUser.id);
        return {
          ...post,
          likes: alreadyLiked ? Math.max(0, post.likes - 1) : post.likes + 1,
          likedByUserIds: alreadyLiked
            ? post.likedByUserIds.filter((id) => id !== currentUser.id)
            : [...post.likedByUserIds, currentUser.id],
        };
      })
    );
  };

  const canUserPostInUniverse = (
    universe: Universe
  ): { allowed: boolean; reason?: string } => {
    if (!activeCycle) {
      return {
        allowed: false,
        reason: "Nenhum ciclo aberto no momento. Aguarde o início do próximo ciclo!",
      };
    }
    if (!currentUser) {
      return { allowed: true };
    }
    const existing = posts.find(
      (p) =>
        p.cycleId === activeCycle.id &&
        p.universe === universe &&
        p.userId === currentUser.id &&
        (p.status === "approved" || p.status === "pending")
    );
    if (existing) {
      return {
        allowed: false,
        reason:
          existing.status === "pending"
            ? "Você já enviou 1 participação nesta aba neste ciclo (aguardando aprovação)."
            : "Limite de 1 post por aba neste ciclo atingido! Você ainda pode participar na outra aba.",
      };
    }
    return { allowed: true };
  };

  const createPost = (data: {
    universe: Universe;
    imageUrl: string;
    caption: string;
    rightsAccepted: boolean;
  }): { ok: boolean; error?: string } => {
    if (!currentUser) {
      return { ok: false, error: "Faça login para publicar." };
    }
    if (!activeCycle) {
      return { ok: false, error: "Não há ciclo ativo no momento." };
    }
    if (!data.imageUrl) {
      return { ok: false, error: "Selecione uma imagem para sua publicação." };
    }
    if (!data.rightsAccepted) {
      return {
        ok: false,
        error: "Confirme a declaração de autoria e direitos de exibição.",
      };
    }

    const check = canUserPostInUniverse(data.universe);
    if (!check.allowed) {
      return { ok: false, error: check.reason };
    }

    const nowMs = Date.now();
    const newPost: Post = {
      id: `post-${nowMs}`,
      cycleId: activeCycle.id,
      userId: currentUser.id,
      username: currentUser.username,
      userAvatar: currentUser.avatarUrl,
      universe: data.universe,
      imageUrl: data.imageUrl,
      caption: data.caption.trim().slice(0, 240),
      status: currentUser.role === "admin" ? "approved" : "pending",
      likes: 0,
      likedByUserIds: [],
      createdAt: "agora",
      createdAtMs: nowMs,
    };

    setPosts((prev) => [newPost, ...prev]);
    setCreateModalOpen(false);
    setView(data.universe);
    notify(
      newPost.status === "approved"
        ? "Publicação publicada direto no ar!"
        : "Recebido! Seu post entrou na fila de aprovação rápida da Breakr."
    );
    return { ok: true };
  };

  const deletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    if (selectedPostId === postId) setSelectedPostId(null);
    notify("Publicação excluída.");
  };

  const moderatePost = (postId: string, status: PostStatus) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, status } : p))
    );
    notify(status === "approved" ? "Post aprovado e publicado no feed!" : "Post reprovado.");
  };

  const toggleBlockUser = (userId: string) => {
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === userId ? { ...p, isBlocked: !p.isBlocked } : p
      )
    );
    notify("Status de acesso do usuário atualizado.");
  };

  const closeActiveCycleAndArchive = () => {
    if (!activeCycle) return;
    const closedDate = new Date().toLocaleDateString("pt-BR");
    const newEntries: HallOfFameEntry[] = [];

    (["quebre", "arte"] as Universe[]).forEach((univ) => {
      const top3 = [...posts]
        .filter(
          (p) =>
            p.cycleId === activeCycle.id &&
            p.universe === univ &&
            p.status === "approved"
        )
        .sort((a, b) => b.likes - a.likes)
        .slice(0, 3);

      top3.forEach((winnerPost, idx) => {
        const rank = (idx + 1) as 1 | 2 | 3;
        const author = profiles.find((u) => u.id === winnerPost.userId);
        const prize =
          rank === 1
            ? activeCycle.prizeFirst
            : rank === 2
            ? activeCycle.prizeSecond
            : activeCycle.prizeThird;

        newEntries.push({
          id: `hof-${activeCycle.id}-${univ}-${rank}`,
          cycleId: activeCycle.id,
          cycleNumber: activeCycle.number,
          cycleTitle: activeCycle.title,
          closedAt: closedDate,
          universe: univ,
          rank,
          postId: winnerPost.id,
          username: winnerPost.username,
          userEmail: author?.email || "breakr2025@gmail.com",
          userAvatar: winnerPost.userAvatar,
          imageUrl: winnerPost.imageUrl,
          caption: winnerPost.caption,
          finalLikes: winnerPost.likes,
          prizeAwarded: prize,
        });
      });
    });

    setHallOfFame((prev) => [...newEntries, ...prev]);
    setCycles((prev) =>
      prev.map((c) => (c.id === activeCycle.id ? { ...c, status: "closed" } : c))
    );
    notify(
      `Ciclo #${String(activeCycle.number).padStart(
        2,
        "0"
      )} encerrado! Os vencedores foram registrados no Hall da Fama.`
    );
  };

  const startNewCycle = (input: NewCycleInput) => {
    const nextNumber =
      cycles.reduce((max, c) => Math.max(max, c.number), 0) + 1;
    const nowDate = new Date();
    const ends = new Date(
      nowDate.getTime() + Math.max(1, input.durationDays) * 24 * 60 * 60 * 1000
    );

    const created: Cycle = {
      id: `cycle-${Date.now()}`,
      number: nextNumber,
      title:
        input.title.trim() ||
        `Ciclo #${String(nextNumber).padStart(2, "0")} — Temporada Breakr`,
      startsAt: nowDate.toISOString(),
      endsAt: ends.toISOString(),
      status: "active",
      prizeFirst:
        input.prizeFirst.trim() ||
        "Cupom 50% OFF + Benefício Especial (Aba 2: arte pode virar estampa)",
      prizeSecond: input.prizeSecond.trim() || "Cupom 30% OFF + Frete Grátis",
      prizeThird: input.prizeThird.trim() || "Cupom 20% OFF na Loja Breakr",
    };

    setCycles((prev) => [
      ...prev.map((c) => ({ ...c, status: "closed" as const })),
      created,
    ]);
    notify(`Novo ${created.title} iniciado e ao vivo!`);
  };

  const updateHallStoreLink = (hofId: string, storeUrl: string) => {
    setHallOfFame((prev) =>
      prev.map((item) =>
        item.id === hofId ? { ...item, storeProductUrl: storeUrl.trim() } : item
      )
    );
    notify("Link da camiseta na loja vinculado à arte vencedora!");
  };

  const submitContactOrReport = (data: {
    type: "contact" | "report";
    senderName: string;
    senderEmail: string;
    subject: string;
    message: string;
    targetPostId?: string;
  }) => {
    const item: ContactMessage = {
      id: `msg-${Date.now()}`,
      type: data.type,
      senderName: data.senderName.trim(),
      senderEmail: data.senderEmail.trim(),
      subject: data.subject.trim(),
      message: data.message.trim(),
      targetPostId: data.targetPostId,
      resolved: false,
      createdAt: new Date().toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => [item, ...prev]);
    setContactModalOpen(false);
    notify(
      data.type === "report"
        ? "Denúncia enviada para análise da moderação Breakr."
        : "Mensagem enviada! A equipe Breakr responderá no seu e-mail."
    );
  };

  const toggleResolveMessage = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, resolved: !m.resolved } : m))
    );
  };

  const openOfficialStore = (source: string, customUrl?: string) => {
    const clickEvent: StoreClickEvent = {
      id: `sc-${Date.now()}`,
      source,
      userId: currentUser?.id,
      createdAt: new Date().toISOString(),
    };
    setStoreClicks((prev) => [clickEvent, ...prev]);

    if (isSupabaseConfigured && supabase) {
      supabase
        .from("store_clicks")
        .insert({ source, user_id: currentUser?.id || null })
        .then(() => {});
    }

    const targetUrl = customUrl || buildStoreUtmUrl(source);
    if (typeof window !== "undefined") {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    }
  };

  const updateCompanyCnpj = (cnpj: string) => {
    setCompanyCnpj(cnpj.trim() || DEFAULT_COMPANY_CNPJ);
    notify("Dados institucionais atualizados!");
  };

  return (
    <BreakrContext.Provider
      value={{
        view,
        setView,
        profiles,
        currentUser,
        cycles,
        activeCycle,
        posts,
        hallOfFame,
        messages,
        storeClicks,
        companyCnpj,
        updateCompanyCnpj,
        selectedProfileUsername,
        openProfile,
        selectedPost,
        setSelectedPostId,
        authModalOpen,
        authModalReason,
        openAuthModal,
        closeAuthModal,
        createModalOpen,
        createModalUniverse,
        openCreateModal,
        closeCreateModal,
        contactModalOpen,
        contactInitialType,
        contactTargetPostId,
        openContactModal,
        closeContactModal,
        sharePayload,
        shareContent,
        closeShareSheet,
        toast,
        notify,
        registerUser,
        loginUser,
        requestPasswordRecovery,
        confirmPasswordRecovery,
        isSupabaseRecoverySession,
        completeSupabaseNewPassword,
        switchDemoRole,
        logout,
        updateOwnProfile,
        deleteOwnAccount,
        toggleLike,
        createPost,
        deletePost,
        canUserPostInUniverse,
        moderatePost,
        toggleBlockUser,
        closeActiveCycleAndArchive,
        startNewCycle,
        updateHallStoreLink,
        submitContactOrReport,
        toggleResolveMessage,
        openOfficialStore,
      }}
    >
      {children}
    </BreakrContext.Provider>
  );
}

export function useBreakr() {
  const ctx = useContext(BreakrContext);
  if (!ctx) {
    throw new Error("useBreakr deve ser utilizado dentro de BreakrProvider");
  }
  return ctx;
}
