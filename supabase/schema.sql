-- ============================================================================
-- BREAKR CLUB - MODELAGEM DE BANCO DE DADOS RELACIONAL (PostgreSQL / Supabase)
-- Autora / Engenheira Responsável: Yarah Pacheco Silva de Oliveira
-- Projeto de Estágio Supervisionado - Ciência da Computação
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABELA DE PERFIS DE USUÁRIOS (Minimização de Dados - Art. 6º, III LGPD)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL CHECK (username ~ '^[a-z0-9._]{3,24}$'),
  avatar_url TEXT,
  bio TEXT DEFAULT 'Membro Breakr Club' CHECK (char_length(bio) <= 180),
  social_url TEXT DEFAULT '' CHECK (char_length(social_url) <= 200),
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin')),
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  terms_accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles (username);

-- Função auxiliar para verificar se o usuário logado é Administrador da Breakr
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 2. TABELA DE CICLOS DE COMPETIÇÃO
CREATE TABLE IF NOT EXISTS public.cycles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  number INTEGER UNIQUE NOT NULL,
  title TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  prize_first TEXT NOT NULL,
  prize_second TEXT NOT NULL,
  prize_third TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TABELA DE PUBLICAÇÕES (1 foto por post; 1 post ativo/pendente por usuário por aba/ciclo)
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cycle_id UUID NOT NULL REFERENCES public.cycles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  universe TEXT NOT NULL CHECK (universe IN ('quebre', 'arte')),
  image_url TEXT NOT NULL,
  caption TEXT DEFAULT '' CHECK (char_length(caption) <= 240),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  likes_count INTEGER NOT NULL DEFAULT 0,
  author_rights_accepted BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uniq_post_per_user_universe_cycle
  ON public.posts (cycle_id, universe, user_id)
  WHERE status IN ('pending', 'approved');

CREATE INDEX IF NOT EXISTS idx_posts_feed ON public.posts (cycle_id, universe, status, created_at DESC);

-- 4. TABELA DE CURTIDAS / VOTOS
CREATE TABLE IF NOT EXISTS public.post_likes (
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);

CREATE OR REPLACE FUNCTION public.sync_post_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.posts SET likes_count = GREATEST(0, likes_count - 1) WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_sync_post_likes ON public.post_likes;
CREATE TRIGGER trg_sync_post_likes
AFTER INSERT OR DELETE ON public.post_likes
FOR EACH ROW EXECUTE FUNCTION public.sync_post_likes_count();

-- 5. TABELA DE HALL DA FAMA (Snapshot dos vencedores ao encerrar cada ciclo)
CREATE TABLE IF NOT EXISTS public.hall_of_fame (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cycle_id UUID NOT NULL REFERENCES public.cycles(id) ON DELETE CASCADE,
  cycle_number INTEGER NOT NULL,
  cycle_title TEXT NOT NULL,
  closed_at TEXT NOT NULL,
  universe TEXT NOT NULL CHECK (universe IN ('quebre', 'arte')),
  rank INTEGER NOT NULL CHECK (rank BETWEEN 1 AND 3),
  post_id UUID REFERENCES public.posts(id) ON DELETE SET NULL,
  username TEXT NOT NULL,
  user_email TEXT NOT NULL,
  user_avatar TEXT,
  image_url TEXT NOT NULL,
  caption TEXT,
  final_likes INTEGER NOT NULL,
  prize_awarded TEXT NOT NULL,
  store_product_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. TABELA FALE CONOSCO E DENÚNCIAS
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL DEFAULT 'contact' CHECK (type IN ('contact', 'report')),
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  target_post_id UUID REFERENCES public.posts(id) ON DELETE SET NULL,
  resolved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. TABELA DE MÉTRICAS DE CLIQUES PARA A LOJA NUVEMSHOP
CREATE TABLE IF NOT EXISTS public.store_clicks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source TEXT NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- POLÍTICAS DE SEGURANÇA (ROW LEVEL SECURITY - RLS)
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hall_of_fame ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_clicks ENABLE ROW LEVEL SECURITY;

-- Leitura pública para visitantes
CREATE POLICY "Leitura publica de perfis" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Leitura publica de ciclos" ON public.cycles FOR SELECT USING (true);
CREATE POLICY "Leitura de posts aprovados, proprios ou admin" ON public.posts
  FOR SELECT USING (status = 'approved' OR auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Leitura publica de votos" ON public.post_likes FOR SELECT USING (true);
CREATE POLICY "Leitura publica do hall da fama" ON public.hall_of_fame FOR SELECT USING (true);
CREATE POLICY "Leitura publica de cliques loja" ON public.store_clicks FOR SELECT USING (true);
CREATE POLICY "Admin le mensagens" ON public.contact_messages FOR SELECT USING (public.is_admin());

-- Perfis (LGPD Art. 18 + Admin)
CREATE POLICY "Usuario cria proprio perfil" ON public.profiles
  FOR INSERT WITH CHECK (
    auth.uid() = id
    AND (
      role = 'member'
      OR lower(email) IN ('breakr2025@gmail.com', 'yarah.pacheco@gmail.com', 'gestao@breakrstore.com.br')
    )
  );
CREATE POLICY "Usuario ou admin edita perfil" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (auth.uid() = id AND role = 'member' AND is_blocked = false)
  );
CREATE POLICY "Usuario exclui proprio perfil" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- Gatilho automático para criar perfil em public.profiles no momento do cadastro em auth.users
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
DECLARE
  v_username TEXT;
  v_role TEXT;
BEGIN
  v_username := COALESCE(
    NULLIF(regexp_replace(lower(COALESCE(NEW.raw_user_meta_data->>'username', '')), '[^a-z0-9._]', '', 'g'), ''),
    'user_' || substr(replace(NEW.id::text, '-', ''), 1, 8)
  );
  v_role := CASE
    WHEN lower(NEW.email) IN ('breakr2025@gmail.com', 'yarah.pacheco@gmail.com', 'gestao@breakrstore.com.br') THEN 'admin'
    ELSE 'member'
  END;

  INSERT INTO public.profiles (id, email, username, avatar_url, bio, social_url, role, marketing_opt_in)
  VALUES (
    NEW.id,
    lower(NEW.email),
    v_username,
    COALESCE(
      NEW.raw_user_meta_data->>'avatar_url',
      'https://api.dicebear.com/9.x/initials/svg?seed=' || v_username || '&backgroundColor=d2ff00&textColor=0e0e11'
    ),
    'Membro Breakr Club',
    '',
    v_role,
    COALESCE((NEW.raw_user_meta_data->>'marketing_opt_in')::boolean, false)
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- Ciclos e Hall da Fama (Somente Admin cria/edita)
CREATE POLICY "Admin gerencia ciclos" ON public.cycles FOR ALL USING (public.is_admin());
CREATE POLICY "Admin gerencia hall da fama" ON public.hall_of_fame FOR ALL USING (public.is_admin());

-- Posts (Usuário cria/exclui próprio; Admin aprova/reprova/exclui)
CREATE POLICY "Usuario autenticado cria post" ON public.posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin modera post" ON public.posts FOR UPDATE USING (public.is_admin());
CREATE POLICY "Usuario ou admin exclui post" ON public.posts FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- Votos
CREATE POLICY "Usuario autenticado vota" ON public.post_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuario remove proprio voto" ON public.post_likes FOR DELETE USING (auth.uid() = user_id);

-- Contato e Cliques Loja
CREATE POLICY "Visitante envia mensagem" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin atualiza mensagem" ON public.contact_messages FOR UPDATE USING (public.is_admin());
CREATE POLICY "Visitante registra clique loja" ON public.store_clicks FOR INSERT WITH CHECK (true);

-- BUCKET DE IMAGENS (Supabase Storage)
INSERT INTO storage.buckets (id, name, public)
VALUES ('posts-media', 'posts-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Imagens publicas para leitura" ON storage.objects
  FOR SELECT USING (bucket_id = 'posts-media');

CREATE POLICY "Upload autenticado de imagens" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'posts-media' AND auth.role() = 'authenticated');

-- CICLO INAUGURAL PADRÃO (Para o site já iniciar com 1 ciclo ativo!)
INSERT INTO public.cycles (number, title, starts_at, ends_at, status, prize_first, prize_second, prize_third)
VALUES (
  1,
  'Ciclo #01 — Temporada Breakr',
  NOW(),
  NOW() + INTERVAL '15 days',
  'active',
  'Cupom 50% OFF + Benefício Especial (Aba 2: arte pode virar camiseta oficial)',
  'Cupom 30% OFF + Frete Grátis na Loja Breakr',
  'Cupom 20% OFF + Destaque Oficial nas Redes Breakr'
)
ON CONFLICT (number) DO NOTHING;
