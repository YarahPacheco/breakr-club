"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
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
  normalizeMediaUrl,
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

export interface ZoomImagePayload {
  url: string;
  username?: string;
  caption?: string;
}

export interface ConfirmDialogPayload {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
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

  zoomImage: ZoomImagePayload | null;
  openImageZoom: (payload: ZoomImagePayload) => void;
  closeImageZoom: () => void;

  confirmDialog: ConfirmDialogPayload | null;
  openConfirmDialog: (payload: ConfirmDialogPayload) => void;
  closeConfirmDialog: () => void;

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
    imageBlob?: Blob;
    mimeType?: string;
    ext?: string;
    caption: string;
    rightsAccepted: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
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

function formatRelativePtBr(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "agora";
  if (diffSec < 3600) return `há ${Math.floor(diffSec / 60)}min`;
  if (diffSec < 86400) return `há ${Math.floor(diffSec / 3600)}h`;
  return `há ${Math.floor(diffSec / 86400)}d`;
}

export function BreakrProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<AppView>("home");
  const [profiles, setProfiles] = useState<UserProfile[]>(
    isSupabaseConfigured ? [] : INITIAL_PROFILES
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [cycles, setCycles] = useState<Cycle[]>(
    isSupabaseConfigured ? [] : INITIAL_CYCLES
  );
  const [posts, setPosts] = useState<Post[]>(
    isSupabaseConfigured ? [] : INITIAL_POSTS
  );
  const [hallOfFame, setHallOfFame] = useState<HallOfFameEntry[]>(
    isSupabaseConfigured ? [] : INITIAL_HALL_OF_FAME
  );
  const [messages, setMessages] = useState<ContactMessage[]>(
    isSupabaseConfigured ? [] : INITIAL_MESSAGES
  );
  const [storeClicks, setStoreClicks] = useState<StoreClickEvent[]>(
    isSupabaseConfigured ? [] : INITIAL_STORE_CLICKS
  );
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
  const [zoomImage, setZoomImage] = useState<ZoomImagePayload | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogPayload | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pendingRecoveryCodes, setPendingRecoveryCodes] = useState<Record<string, string>>({});
  const [isSupabaseRecoverySession, setIsSupabaseRecoverySession] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Sincronização completa com o PostgreSQL do Supabase em Produção
  const loadFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;

    const [
      { data: profRows },
      { data: cycleRows },
      { data: postRows },
      { data: likeRows },
      { data: hofRows },
      { data: clickRows },
      { data: msgRows },
    ] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("cycles").select("*").order("number", { ascending: true }),
      supabase.from("posts").select("*").order("created_at", { ascending: false }),
      supabase.from("post_likes").select("post_id, user_id"),
      supabase.from("hall_of_fame").select("*").order("cycle_number", { ascending: false }),
      supabase.from("store_clicks").select("*").order("created_at", { ascending: false }),
      supabase.from("contact_messages").select("*").order("created_at", { ascending: false }),
    ]);

    const mappedProfiles: UserProfile[] = (profRows || []).map((r) => ({
      id: r.id,
      email: r.email,
      username: r.username,
      avatarUrl:
        normalizeMediaUrl(r.avatar_url) ||
        `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
          r.username
        )}&backgroundColor=d2ff00&textColor=0e0e11`,
      bio: r.bio || "Membro Breakr Club",
      socialUrl: r.social_url || "",
      role: r.role === "admin" ? "admin" : "member",
      isBlocked: Boolean(r.is_blocked),
      marketingOptIn: Boolean(r.marketing_opt_in),
      termsAcceptedAt: r.terms_accepted_at,
      createdAt: r.created_at,
    }));
    setProfiles(mappedProfiles);

    const profileMap = new Map(mappedProfiles.map((u) => [u.id, u]));

    setCycles(
      (cycleRows || []).map((c) => ({
        id: c.id,
        number: c.number,
        title: c.title,
        startsAt: c.starts_at,
        endsAt: c.ends_at,
        status: c.status === "active" ? "active" : "closed",
        prizeFirst: c.prize_first,
        prizeSecond: c.prize_second,
        prizeThird: c.prize_third,
      }))
    );

    const likesByPost = new Map<string, string[]>();
    (likeRows || []).forEach((lk) => {
      const arr = likesByPost.get(lk.post_id) || [];
      arr.push(lk.user_id);
      likesByPost.set(lk.post_id, arr);
    });

    setPosts(
      (postRows || []).map((p) => {
        const author = profileMap.get(p.user_id);
        const likers = likesByPost.get(p.id) || [];
        return {
          id: p.id,
          cycleId: p.cycle_id,
          userId: p.user_id,
          username: author?.username || "membro",
          userAvatar:
            author?.avatarUrl ||
            "https://api.dicebear.com/9.x/initials/svg?seed=BR&backgroundColor=d2ff00&textColor=0e0e11",
          universe: p.universe === "arte" ? "arte" : "quebre",
          imageUrl: normalizeMediaUrl(p.image_url),
          caption: p.caption || "",
          status: p.status as PostStatus,
          likes: likers.length,
          likedByUserIds: likers,
          createdAt: formatRelativePtBr(p.created_at),
          createdAtMs: new Date(p.created_at).getTime(),
        };
      })
    );

    setHallOfFame(
      (hofRows || []).map((h) => ({
        id: h.id,
        cycleId: h.cycle_id,
        cycleNumber: h.cycle_number,
        cycleTitle: h.cycle_title,
        closedAt: h.closed_at,
        universe: h.universe === "arte" ? "arte" : "quebre",
        rank: h.rank as 1 | 2 | 3,
        postId: h.post_id || "",
        username: h.username,
        userEmail: h.user_email,
        userAvatar:
          normalizeMediaUrl(h.user_avatar) ||
          `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
            h.username
          )}&backgroundColor=d2ff00&textColor=0e0e11`,
        imageUrl: normalizeMediaUrl(h.image_url),
        caption: h.caption || "",
        finalLikes: h.final_likes,
        prizeAwarded: h.prize_awarded,
        storeProductUrl: h.store_product_url || undefined,
      }))
    );

    if (clickRows) {
      setStoreClicks(
        clickRows.map((sc) => ({
          id: sc.id,
          source: sc.source,
          userId: sc.user_id || undefined,
          createdAt: sc.created_at,
        }))
      );
    }

    if (msgRows) {
      setMessages(
        msgRows.map((m) => ({
          id: m.id,
          type: m.type === "report" ? "report" : "contact",
          senderName: m.sender_name,
          senderEmail: m.sender_email,
          subject: m.subject,
          message: m.message,
          targetPostId: m.target_post_id || undefined,
          resolved: Boolean(m.resolved),
          createdAt: new Date(m.created_at).toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          }),
        }))
      );
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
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
    } else if (supabase) {
      loadFromSupabase();
      supabase.auth.getSession().then(({ data }) => {
        if (data.session?.user) {
          setCurrentUserId(data.session.user.id);
        }
      });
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

    if (isSupabaseConfigured && supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY") {
          setIsSupabaseRecoverySession(true);
          setAuthModalOpen(true);
        } else if (session?.user) {
          setCurrentUserId(session.user.id);
          loadFromSupabase();
        } else if (event === "SIGNED_OUT") {
          setCurrentUserId(null);
        }
      });
      return () => {
        listener.subscription.unsubscribe();
      };
    }
  }, [loadFromSupabase]);

  useEffect(() => {
    if (!hydrated || isSupabaseConfigured) return;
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

  const openImageZoom = (payload: ZoomImagePayload) => setZoomImage(payload);
  const closeImageZoom = () => setZoomImage(null);

  const openConfirmDialog = (payload: ConfirmDialogPayload) => setConfirmDialog(payload);
  const closeConfirmDialog = () => setConfirmDialog(null);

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

    const avatarUrl = `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
      cleanUser
    )}&backgroundColor=d2ff00&textColor=0e0e11`;
    const assignedRole = ADMIN_EMAILS.includes(cleanEmail) ? "admin" : "member";

    if (isSupabaseConfigured && supabase) {
      const { data: authData, error: sbErr } = await supabase.auth.signUp({
        email: cleanEmail,
        password: input.password,
        options: {
          data: {
            username: cleanUser,
            avatar_url: avatarUrl,
            marketing_opt_in: input.marketingOptIn,
          },
        },
      });
      if (sbErr || !authData.user) {
        return { ok: false, error: sbErr?.message || "Erro ao registrar conta." };
      }

      if (authData.session) {
        await supabase.from("profiles").upsert(
          {
            id: authData.user.id,
            email: cleanEmail,
            username: cleanUser,
            avatar_url: avatarUrl,
            bio: "Membro Breakr Club",
            social_url: "",
            role: assignedRole,
            marketing_opt_in: input.marketingOptIn,
          },
          { onConflict: "id" }
        );
        await loadFromSupabase();
        setCurrentUserId(authData.user.id);
        setAuthModalOpen(false);
        notify(`Bem-vindo(a), @${cleanUser}! Conta criada com sucesso.`);
      } else {
        await loadFromSupabase();
        setAuthModalOpen(false);
        notify(`Quase lá, @${cleanUser}! Confirme o link enviado para ${cleanEmail} para entrar.`);
      }
      return { ok: true };
    }

    const nowIso = new Date().toISOString();
    const newProfile: UserProfile = {
      id: `user-${Date.now()}`,
      email: cleanEmail,
      username: cleanUser,
      password: input.password,
      avatarUrl,
      bio: "Membro Breakr Club",
      socialUrl: "",
      role: assignedRole,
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

    if (isSupabaseConfigured && supabase) {
      const targetEmail = found ? found.email : clean;
      if (!targetEmail.includes("@")) {
        return { ok: false, error: "Usuário não encontrado. Verifique seu @ ou use seu e-mail." };
      }
      const { data: signData, error: sbErr } =
        await supabase.auth.signInWithPassword({
          email: targetEmail,
          password,
        });
      if (sbErr || !signData.user) {
        return { ok: false, error: "E-mail ou senha incorretos." };
      }
      if (found?.isBlocked) {
        await supabase.auth.signOut();
        return { ok: false, error: "Esta conta foi suspensa pela moderação." };
      }
      await loadFromSupabase();
      setCurrentUserId(signData.user.id);
      setAuthModalOpen(false);
      notify(`Olá novamente, @${found?.username || clean}!`);
      return { ok: true };
    }

    if (!found) {
      return {
        ok: false,
        error: "Conta não encontrada. Crie seu @ na aba 'Criar Meu @'!",
      };
    }

    const expectedPassword = found.password || "123456";
    if (password !== expectedPassword) {
      return { ok: false, error: "Senha incorreta. Tente novamente!" };
    }

    if (found.isBlocked) {
      return { ok: false, error: "Esta conta foi suspensa pela moderação." };
    }
    setCurrentUserId(found.id);
    setAuthModalOpen(false);
    notify(`Olá novamente, @${found.username}!`);
    return { ok: true };
  };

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
    if (isSupabaseConfigured) return;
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
    if (isSupabaseConfigured && supabase) {
      supabase.auth.signOut();
    }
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

    if (isSupabaseConfigured && supabase) {
      supabase
        .from("profiles")
        .update({
          username: cleanUser,
          bio: data.bio.slice(0, 180),
          social_url: cleanSocial.slice(0, 200),
          avatar_url: data.avatarUrl || currentUser.avatarUrl,
        })
        .eq("id", currentUser.id)
        .then(() => loadFromSupabase());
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

  const performDeleteOwnAccount = () => {
    if (!currentUser) return;
    const uid = currentUser.id;

    if (isSupabaseConfigured && supabase) {
      supabase
        .from("profiles")
        .delete()
        .eq("id", uid)
        .then(() => supabase?.auth.signOut());
    }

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

  const deleteOwnAccount = () => {
    if (!currentUser) return;
    setConfirmDialog({
      title: "Excluir Conta Permanentemente",
      message:
        "Tem certeza que deseja excluir sua conta e todas as suas publicações? Esta ação é permanente e não poderá ser desfeita.",
      confirmLabel: "Sim, Excluir Conta",
      onConfirm: performDeleteOwnAccount,
    });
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

    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    const alreadyLiked = target.likedByUserIds.includes(currentUser.id);

    if (isSupabaseConfigured && supabase) {
      if (alreadyLiked) {
        supabase
          .from("post_likes")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", currentUser.id)
          .then(() => loadFromSupabase());
      } else {
        supabase
          .from("post_likes")
          .insert({ post_id: postId, user_id: currentUser.id })
          .then(() => loadFromSupabase());
      }
    }

    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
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

  const createPost = async (data: {
    universe: Universe;
    imageUrl: string;
    imageBlob?: Blob;
    mimeType?: string;
    ext?: string;
    caption: string;
    rightsAccepted: boolean;
  }): Promise<{ ok: boolean; error?: string }> => {
    if (!currentUser) {
      return { ok: false, error: "Faça login para publicar." };
    }
    if (!activeCycle) {
      return { ok: false, error: "Não há ciclo ativo no momento." };
    }
    if (!data.imageUrl && !data.imageBlob) {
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

    const initialStatus: PostStatus =
      currentUser.role === "admin" ? "approved" : "pending";
    const nowMs = Date.now();

    if (isSupabaseConfigured && supabase) {
      let finalImgUrl = data.imageUrl;
      try {
        const uploadBlob =
          data.imageBlob || (await (await fetch(data.imageUrl)).blob());
        const ext = (data.ext || "webp").replace(/[^a-z0-9]/gi, "").toLowerCase() || "webp";
        const contentType = data.mimeType || uploadBlob.type || "image/webp";
        const filePath = `${currentUser.id}/${nowMs}.${ext}`;

        const { error: upErr } = await supabase.storage
          .from("posts-media")
          .upload(filePath, uploadBlob, { contentType, upsert: true });

        if (upErr) {
          return {
            ok: false,
            error: `Erro ao enviar imagem para a nuvem: ${upErr.message}`,
          };
        }

        const { data: pub } = supabase.storage
          .from("posts-media")
          .getPublicUrl(filePath);
        if (pub?.publicUrl) {
          finalImgUrl = pub.publicUrl;
        }
      } catch {
        // Caso não consiga enviar ao bucket, mantém dataUrl validada
      }

      const { error: insertErr } = await supabase.from("posts").insert({
        cycle_id: activeCycle.id,
        user_id: currentUser.id,
        universe: data.universe,
        image_url: finalImgUrl,
        caption: data.caption.trim().slice(0, 240),
        status: initialStatus,
        author_rights_accepted: true,
      });

      if (insertErr) {
        return {
          ok: false,
          error: insertErr.message.includes("uniq_post_per_user")
            ? "Limite de 1 publicação por aba neste ciclo já atingido!"
            : `Não foi possível salvar a publicação: ${insertErr.message}`,
        };
      }

      await loadFromSupabase();
      setCreateModalOpen(false);
      setView(data.universe);
      notify(
        initialStatus === "approved"
          ? "Publicação publicada direto no ar!"
          : "Recebido! Seu post entrou na fila de aprovação rápida da Breakr."
      );
      return { ok: true };
    }

    const newPost: Post = {
      id: `post-${nowMs}`,
      cycleId: activeCycle.id,
      userId: currentUser.id,
      username: currentUser.username,
      userAvatar: currentUser.avatarUrl,
      universe: data.universe,
      imageUrl: data.imageUrl,
      caption: data.caption.trim().slice(0, 240),
      status: initialStatus,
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

  const performDeletePost = (postId: string) => {
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("posts")
        .delete()
        .eq("id", postId)
        .then(() => loadFromSupabase());
    }
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    if (selectedPostId === postId) setSelectedPostId(null);
    notify("Publicação excluída.");
  };

  const deletePost = (postId: string) => {
    setConfirmDialog({
      title: "Confirmar Exclusão",
      message:
        "Tem certeza que deseja excluir esta publicação? Esta ação não poderá ser desfeita.",
      confirmLabel: "Sim, Excluir",
      onConfirm: () => performDeletePost(postId),
    });
  };

  const moderatePost = (postId: string, status: PostStatus) => {
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("posts")
        .update({ status })
        .eq("id", postId)
        .then(() => loadFromSupabase());
    }
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, status } : p))
    );
    notify(status === "approved" ? "Post aprovado e publicado no feed!" : "Post reprovado.");
  };

  const toggleBlockUser = (userId: string) => {
    const target = profiles.find((p) => p.id === userId);
    if (target && isSupabaseConfigured && supabase) {
      supabase
        .from("profiles")
        .update({ is_blocked: !target.isBlocked })
        .eq("id", userId)
        .then(() => loadFromSupabase());
    }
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

    if (isSupabaseConfigured && supabase) {
      (async () => {
        if (newEntries.length > 0) {
          await supabase.from("hall_of_fame").insert(
            newEntries.map((e) => ({
              cycle_id: e.cycleId,
              cycle_number: e.cycleNumber,
              cycle_title: e.cycleTitle,
              closed_at: e.closedAt,
              universe: e.universe,
              rank: e.rank,
              post_id: e.postId || null,
              username: e.username,
              user_email: e.userEmail,
              user_avatar: e.userAvatar,
              image_url: e.imageUrl,
              caption: e.caption,
              final_likes: e.finalLikes,
              prize_awarded: e.prizeAwarded,
            }))
          );
        }
        await supabase
          .from("cycles")
          .update({ status: "closed" })
          .eq("id", activeCycle.id);
        await loadFromSupabase();
      })();
    }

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

    if (isSupabaseConfigured && supabase) {
      (async () => {
        await supabase.from("cycles").update({ status: "closed" }).eq("status", "active");
        await supabase.from("cycles").insert({
          number: created.number,
          title: created.title,
          starts_at: created.startsAt,
          ends_at: created.endsAt,
          status: "active",
          prize_first: created.prizeFirst,
          prize_second: created.prizeSecond,
          prize_third: created.prizeThird,
        });
        await loadFromSupabase();
      })();
    }

    setCycles((prev) => [
      ...prev.map((c) => ({ ...c, status: "closed" as const })),
      created,
    ]);
    notify(`Novo ${created.title} iniciado e ao vivo!`);
  };

  const updateHallStoreLink = (hofId: string, storeUrl: string) => {
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("hall_of_fame")
        .update({ store_product_url: storeUrl.trim() })
        .eq("id", hofId)
        .then(() => loadFromSupabase());
    }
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
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("contact_messages")
        .insert({
          type: data.type,
          sender_name: data.senderName.trim(),
          sender_email: data.senderEmail.trim(),
          subject: data.subject.trim(),
          message: data.message.trim(),
          target_post_id: data.targetPostId || null,
        })
        .then(() => loadFromSupabase());
    }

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
    const target = messages.find((m) => m.id === id);
    if (target && isSupabaseConfigured && supabase) {
      supabase
        .from("contact_messages")
        .update({ resolved: !target.resolved })
        .eq("id", id)
        .then(() => loadFromSupabase());
    }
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
        zoomImage,
        openImageZoom,
        closeImageZoom,
        confirmDialog,
        openConfirmDialog,
        closeConfirmDialog,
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
