# BREAKR CLUB — Comunidade Oficial & Gamificação UGC

Plataforma web responsiva desenvolvida para a marca **Breakr Streetwear** (`breakrstore.com.br`), projetada para elevar a prova social, engajamento de comunidade e conversão de vendas do e-commerce oficial na Nuvemshop.

- **Desenvolvedora / Arquiteta:** Yarah Pacheco Silva de Oliveira
- **GitHub:** [https://github.com/YarahPacheco](https://github.com/YarahPacheco)
- **LinkedIn:** [https://www.linkedin.com/in/yarah-pacheco](https://www.linkedin.com/in/yarah-pacheco)
- **Finalidade Acadêmica:** Projeto real de prestação de serviços e comprovação de Estágio Supervisionado em Ciência da Computação.

---

## Arquitetura e Tecnologias

- **Frontend & SSR:** Next.js 14 (App Router) + React 18 + TypeScript
- **Estilização & Responsividade:** Tailwind CSS (Mobile-First, Brutalismo Editorial equilibrado entre tons escuros e blocos Off-White)
- **Banco de Dados, Autenticação & Storage:** Supabase (PostgreSQL com Row Level Security, Triggers SQL e Object Storage)
- **Otimização de Mídia:** Compressão client-side em HTML5 Canvas para formato `WebP` antes do upload
- **Infraestrutura de Produção:** Vercel + Subdomínio `.com.br` (`CNAME`) integrado ao domínio oficial da marca

## Funcionalidades Implementadas (MVP)

1. **Navegação Livre + Cadastro Essencial (LGPD):** Visitantes navegam sem barreiras; cadastro rápido apenas com `e-mail` e `@username` (Art. 6º, III da LGPD) e exclusão autônoma de conta/posts (Art. 18 da LGPD).
2. **Duas Competições Simultâneas:**
   - **01. Não Poste, Quebre:** Galeria de fotos radicais e lifestyle urbano.
   - **02. Sua Arte na Breakr:** Envio de artes autorais para estampar novos drops.
3. **Ranking Top 3 ao Vivo & Pesquisa por `@`:** Pódio atualizado em tempo real por curtidas (1 voto por post por usuário), busca rápida de participantes e links diretos compartilháveis (`?post=` e `?u=`).
4. **Hall da Fama ("Tapete Vermelho"):** Histórico permanente dos ciclos encerrados com conexão direta para peças lançadas na loja.
5. **Painel Administrativo Intuitivo:** Fila de moderação prévia de posts, abertura/encerramento de ciclos, cópia de e-mails de vencedores para envio de cupons, caixa de mensagens (*Fale Conosco* / Denúncias) e métricas de tráfego com UTM para a loja Nuvemshop.

## Como Executar Localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`. Para conectar ao banco PostgreSQL em produção, copie `.env.example` para `.env.local`, preencha as credenciais do projeto Supabase e execute o script `supabase/schema.sql` no SQL Editor.
