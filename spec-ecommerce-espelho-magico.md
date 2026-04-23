# Moda Mirror — Especificação de E-commerce com Espelho Mágico

> **Projeto:** E-commerce de moda com try-on virtual por IA (Gemini 2.5 Flash Image / Nano Banana)
> **Stack:** Next.js 15 (App Router) · TypeScript 5 · Tailwind CSS · Prisma · PostgreSQL · Gemini 2.5 Flash Image
> **Metodologia:** TDD (Test-Driven Development) — testes antes da implementação
> **Formato da spec:** 6 sprints (0–5), cada sprint dividido em **Arquitetura / Design / Review**

---

## 1. Visão

E-commerce de roupas com diferencial competitivo no **"Espelho Mágico"**: o usuário envia uma foto sua e visualiza como uma peça do catálogo fica no seu corpo, usando composição por IA generativa (Gemini 2.5 Flash Image). Além do try-on virtual, o sistema cobre vitrine de produtos, carrinho, lista de favoritos, checkout, autenticação e painel administrativo para gestão de catálogo.

## 2. Usuários-alvo

| Persona | Objetivo principal |
|---|---|
| **Cliente (shopper)** | Explorar catálogo, experimentar virtualmente, favoritar, comprar |
| **Visitante (anônimo)** | Explorar catálogo e usar espelho mágico sem criar conta |
| **Admin** | Cadastrar/editar produtos, ver pedidos, gerenciar estoque |

## 3. Funcionalidades do MVP

1. **Vitrine** — listagem com filtros (categoria, preço, tamanho, cor) e busca
2. **Detalhe do produto** — galeria, descrição, variantes (cor/tamanho), preço, estoque
3. **Carrinho** — adicionar/remover/atualizar quantidade, persistente por sessão e por usuário
4. **Favoritos (wishlist)** — marcar produtos para depois, sincroniza com conta
5. **Espelho Mágico** — upload de foto + seleção de produto → imagem composta via IA
6. **Autenticação** — email/senha + Google OAuth (NextAuth v5)
7. **Checkout** — endereço + pagamento (Mercado Pago)
8. **Admin** — CRUD de produtos, upload de imagens, gestão de pedidos

---

## 4. Arquitetura técnica global

### 4.1 Stack completa

| Camada | Tecnologia | Justificativa |
|---|---|---|
| Framework | Next.js 15 (App Router) | SSR/ISR para SEO do catálogo, Route Handlers para API |
| Linguagem | TypeScript 5 (strict mode) | Segurança de tipos ponta-a-ponta |
| Estilo | Tailwind CSS + shadcn/ui | Design system acessível e customizável |
| Estado cliente | Zustand + persist middleware | Carrinho/favoritos leves e persistentes |
| Estado servidor | TanStack Query (React Query) | Cache, revalidação, mutations |
| Validação | Zod | Schema único para API, forms e DB |
| Forms | React Hook Form + zodResolver | Performance + DX |
| ORM | Prisma | Type-safety com o schema do Postgres |
| DB | PostgreSQL 16 | Relacional robusto para catálogo/pedidos |
| Auth | NextAuth v5 (Auth.js) | Integração nativa com Next.js 15 |
| Pagamento | Mercado Pago SDK | Padrão BR, PIX + cartão |
| IA | `@google/genai` (Gemini 2.5 Flash Image) | Composição foto-usuário + foto-produto |
| Imagens | Sharp (server) + next/image | Processamento e otimização |
| Storage | S3-compatible (Cloudflare R2 ou Supabase Storage) | Fotos de usuário e catálogo |
| Testes unit | Vitest + @testing-library/react | Mais rápido que Jest, compatível com Vite |
| Testes integração | Vitest + MSW (Mock Service Worker) | Mock de APIs externas |
| Testes E2E | Playwright (opcional, Sprint 5) | Fluxos críticos: checkout, try-on |
| Animação | Framer Motion | Micro-interações e page transitions |
| Ícones | lucide-react | Leve, tree-shakeable |
| Toast/feedback | sonner | Acessível, estilizável |
| Lint | ESLint + Prettier + Husky | Qualidade pré-commit |

### 4.2 Estrutura de pastas

```
moda-mirror/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (shop)/                    # Rotas públicas do e-commerce
│   │   │   ├── page.tsx               # Home/vitrine
│   │   │   ├── produtos/
│   │   │   │   ├── page.tsx           # Listagem com filtros
│   │   │   │   └── [slug]/page.tsx    # Detalhe do produto
│   │   │   ├── carrinho/page.tsx
│   │   │   ├── favoritos/page.tsx
│   │   │   ├── espelho/page.tsx       # Espelho Mágico
│   │   │   └── checkout/page.tsx
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── cadastro/page.tsx
│   │   ├── admin/
│   │   │   ├── produtos/
│   │   │   └── pedidos/
│   │   ├── api/
│   │   │   ├── products/route.ts
│   │   │   ├── cart/route.ts
│   │   │   ├── wishlist/route.ts
│   │   │   ├── tryon/route.ts         # Orquestra Gemini
│   │   │   ├── checkout/route.ts
│   │   │   └── webhooks/mp/route.ts   # Mercado Pago webhook
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                        # shadcn primitives (button, dialog, etc.)
│   │   ├── atoms/                     # Price, Badge, Avatar, Skeleton
│   │   ├── molecules/                 # ProductCard, CartItem, FilterGroup
│   │   ├── organisms/                 # ProductGrid, CartDrawer, Header, Footer
│   │   └── templates/                 # PageLayout, AdminLayout
│   ├── features/
│   │   ├── catalog/                   # hooks, queries, schemas
│   │   ├── cart/
│   │   ├── wishlist/
│   │   ├── tryon/
│   │   ├── checkout/
│   │   └── admin/
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   ├── ai/
│   │   │   ├── gemini-client.ts
│   │   │   └── tryon-service.ts
│   │   ├── payments/mercadopago.ts
│   │   ├── storage/r2-client.ts
│   │   └── utils/
│   ├── hooks/                         # Hooks genéricos (useDebounce, etc.)
│   ├── stores/                        # Zustand stores (cart, wishlist)
│   ├── types/                         # Tipos globais
│   └── tests/
│       ├── setup.ts
│       ├── fixtures/
│       └── mocks/
├── public/
├── .env.example
├── vitest.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

### 4.3 Camadas arquiteturais

```
┌─────────────────────────────────────────┐
│ PRESENTATION                            │
│ components/ (atoms→molecules→organisms) │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│ APPLICATION                             │
│ features/ (hooks, queries, mutations)   │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│ DOMAIN                                  │
│ types/, zod schemas, business rules     │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│ INFRASTRUCTURE                          │
│ lib/prisma, lib/ai, lib/payments        │
└─────────────────────────────────────────┘
```

**Regra de dependência:** camadas superiores dependem das inferiores, nunca o inverso.

### 4.4 System Design — Fluxo do Espelho Mágico

```
┌─────────┐   1. upload foto    ┌──────────────┐
│ Browser │────────────────────▶│ /api/tryon   │
│         │                     │   /upload    │
└─────────┘                     └──────┬───────┘
     ▲                                 │
     │                         2. salva temp
     │                                 ▼
     │                         ┌──────────────┐
     │                         │ R2 Storage   │
     │                         └──────────────┘
     │
     │   5. retorna URL
     │   ────────────┐
     │               │
┌────┴────┐          │         ┌──────────────────────┐
│ Browser │──3. compose ──────▶│ /api/tryon/compose   │
│         │   (userPhoto +     │                      │
└─────────┘    productId)      │  - valida (Zod)      │
                               │  - checa cache Redis │
                               │  - chama Gemini      │
                               │  - salva resultado   │
                               └──────┬───────────────┘
                                      │
                                      │ 4. chama
                                      ▼
                               ┌──────────────────────┐
                               │ Gemini 2.5 Flash     │
                               │ Image (Nano Banana)  │
                               │  - userPhoto         │
                               │  - productPhoto      │
                               │  - prompt composto   │
                               └──────────────────────┘
```

**Prompt de composição (template):**

```
You are a virtual try-on engine. Compose a new image showing the person
from the first image wearing the garment from the second image.
Preserve the person's face, body proportions, and pose.
Preserve the garment's colors, texture, and silhouette.
Output a high-quality, realistic image with neutral studio background.
Garment category: {category}
```

**Considerações críticas:**

- **Rate limiting:** 5 composições por IP/hora (anônimo), 30 por usuário/hora
- **Cache:** hash(userPhotoId + productId) → URL da imagem composta (Redis/Upstash)
- **Moderação:** validar que a foto enviada contém um rosto/corpo (rejeitar NSFW via classifier leve)
- **Privacidade:** fotos de usuários deletadas após 24h (LGPD); não usadas para treino
- **Fallback:** se o Gemini falhar, mostrar skeleton + mensagem "Tente novamente"

### 4.5 Data Model (Prisma)

```prisma
model User {
  id         String   @id @default(cuid())
  email      String   @unique
  name       String?
  role       Role     @default(CUSTOMER)
  cart       Cart?
  wishlist   Wishlist?
  orders     Order[]
  tryOns     TryOn[]
  createdAt  DateTime @default(now())
}

enum Role { CUSTOMER ADMIN }

model Product {
  id          String    @id @default(cuid())
  slug        String    @unique
  name        String
  description String    @db.Text
  priceCents  Int
  category    String
  images      Image[]
  variants    Variant[]
  active      Boolean   @default(true)
  createdAt   DateTime  @default(now())
}

model Variant {
  id        String  @id @default(cuid())
  product   Product @relation(fields: [productId], references: [id])
  productId String
  size      String
  color     String
  stock     Int     @default(0)
  sku       String  @unique
}

model Image {
  id        String  @id @default(cuid())
  product   Product @relation(fields: [productId], references: [id])
  productId String
  url       String
  alt       String
  order     Int
}

model Cart {
  id     String     @id @default(cuid())
  user   User       @relation(fields: [userId], references: [id])
  userId String     @unique
  items  CartItem[]
}

model CartItem {
  id        String  @id @default(cuid())
  cart      Cart    @relation(fields: [cartId], references: [id])
  cartId    String
  variant   Variant @relation(fields: [variantId], references: [id])
  variantId String
  quantity  Int
  @@unique([cartId, variantId])
}

model Wishlist {
  id        String    @id @default(cuid())
  user      User      @relation(fields: [userId], references: [id])
  userId    String    @unique
  products  Product[]
}

model TryOn {
  id             String   @id @default(cuid())
  user           User?    @relation(fields: [userId], references: [id])
  userId         String?
  sessionId      String?
  userPhotoUrl   String
  productId      String
  resultImageUrl String?
  status         TryOnStatus @default(PENDING)
  createdAt      DateTime @default(now())
  expiresAt      DateTime
}

enum TryOnStatus { PENDING PROCESSING DONE FAILED }

model Order {
  id          String      @id @default(cuid())
  user        User        @relation(fields: [userId], references: [id])
  userId      String
  items       OrderItem[]
  totalCents  Int
  status      OrderStatus @default(PENDING)
  paymentId   String?
  address     Json
  createdAt   DateTime    @default(now())
}

enum OrderStatus { PENDING PAID SHIPPED DELIVERED CANCELLED }

model OrderItem {
  id        String @id @default(cuid())
  order     Order  @relation(fields: [orderId], references: [id])
  orderId   String
  variantId String
  quantity  Int
  priceCents Int
}
```

### 4.6 Modularização de componentes visuais (Atomic Design adaptado)

| Nível | Exemplos | Regra |
|---|---|---|
| **Primitives (ui/)** | Button, Input, Dialog, Sheet, Tooltip | Vindos do shadcn, só primitives acessíveis |
| **Atoms** | Price, Badge, RatingStars, Skeleton, Logo | Sem lógica de negócio, puramente visuais |
| **Molecules** | ProductCard, CartItem, WishlistButton, FilterGroup, UploadZone | Combinam atoms, recebem props tipadas |
| **Organisms** | Header, Footer, ProductGrid, CartDrawer, MirrorComposer | Orquestram molecules, conectam com features/ |
| **Templates** | ShopLayout, AdminLayout, AuthLayout | Estrutura de página sem conteúdo real |

**Regra de ouro:** componentes de nível N só podem importar de níveis ≤ N. Atoms **nunca** fazem fetch.

### 4.7 Design Tokens (Tailwind)

```ts
// tailwind.config.ts (trecho)
theme: {
  extend: {
    colors: {
      brand: {
        50:  '#fdf6ee',
        500: '#c2410c', // terracota — categoria moda
        900: '#1c1917',
      },
      neutral: { /* tons quentes off-white */ },
      success: '#16a34a',
      danger:  '#dc2626',
    },
    fontFamily: {
      display: ['"Fraunces"', 'serif'],   // títulos
      body:    ['"Inter"', 'sans-serif'], // corpo
    },
    spacing: { /* base 4px */ },
    borderRadius: { card: '16px', pill: '9999px' },
  }
}
```

---

## 5. Estratégia de testes (TDD)

### 5.1 Pirâmide de testes

```
       ╱ E2E (Playwright)        ← 5 fluxos críticos
      ╱  Integration (Vitest+MSW)← APIs + hooks
     ╱___ Unit (Vitest + RTL)    ← maioria (~70%)
```

### 5.2 Workflow TDD para cada função/componente

1. **🔴 Red** — escrever teste que descreve o comportamento esperado (falha)
2. **🟢 Green** — implementar o mínimo para o teste passar
3. **🔵 Refactor** — limpar, extrair, renomear mantendo testes verdes
4. **Repeat** — novo teste, novo comportamento

### 5.3 Padrões obrigatórios

- Cada função pura em `lib/` tem teste unitário
- Cada componente em `molecules/` e `organisms/` tem teste de renderização + interação
- Cada route handler em `app/api/` tem teste de integração
- Cada feature tem `__tests__/` colocal
- Cobertura mínima: **80%** para `lib/` e `features/`, 60% geral

### 5.4 Fixtures e factories

```ts
// src/tests/fixtures/product.ts
export const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 'prod_1',
  slug: 'vestido-midi',
  name: 'Vestido Midi Linho',
  priceCents: 29990,
  // ...
  ...overrides,
});
```

---

# 📋 SPRINTS

Cada sprint segue a estrutura: **Arquitetura → Design → Review**. Dentro de Arquitetura e Design, tarefas seguem TDD (teste antes da implementação).

---

## 🧱 Sprint 0 — Fundação (3–4 dias)

**Objetivo:** projeto de pé, CI rodando, design system base e primeiro componente testado.

### 🏛️ Arquitetura

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 0.A1 | Inicializar projeto Next.js 15 + TS strict | — | `npx create-next-app@latest` com App Router |
| 0.A2 | Configurar Tailwind + shadcn/ui | — | `npx shadcn@latest init` |
| 0.A3 | Configurar Vitest + @testing-library/react + MSW | Smoke test `1+1===2` | `vitest.config.ts`, `tests/setup.ts` |
| 0.A4 | Configurar ESLint + Prettier + Husky + lint-staged | — | Pre-commit hook rodando `pnpm test` + lint |
| 0.A5 | Setup Prisma + schema inicial (User, Product, Variant) | Teste de conexão DB | `prisma migrate dev` |
| 0.A6 | Setup GitHub Actions (CI: lint + test + build) | — | `.github/workflows/ci.yml` |
| 0.A7 | Função utilitária `formatPrice(cents, locale)` | `formatPrice.test.ts`: retorna `"R$ 299,90"` para `29990` | Implementar com `Intl.NumberFormat` |
| 0.A8 | Função `slugify(text)` | Testes: acentos, espaços, maiúsculas | Implementar |

### 🎨 Design

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 0.D1 | Design tokens no `tailwind.config.ts` | — | Paleta, tipografia, spacing, radius |
| 0.D2 | Storybook ou Ladle para visualizar componentes | — | Opcional, mas recomendado |
| 0.D3 | Atom `<Price />` | Renderiza valor formatado, aplica classe de desconto se `original > current` | Implementar |
| 0.D4 | Atom `<Badge variant="sale\|new\|low-stock" />` | Variantes renderizam cores corretas | Implementar |
| 0.D5 | Atom `<Skeleton />` + shimmer | Renderiza com `aria-busy="true"` | Implementar |
| 0.D6 | Template `<ShopLayout>` com Header/Footer placeholders | Renderiza `children` no main | Implementar |

### ✅ Review

**Checklist de saída do Sprint 0:**
- [ ] `pnpm dev` roda sem erros
- [ ] `pnpm test` passa com ≥ 5 testes unitários
- [ ] `pnpm build` gera build de produção
- [ ] CI verde no GitHub
- [ ] Pre-commit bloqueia commit com teste quebrado
- [ ] Design tokens documentados em `/docs/design-system.md`
- [ ] Storybook/Ladle mostra `<Price>`, `<Badge>`, `<Skeleton>` em todas as variantes
- [ ] Prisma migrate aplicada, `prisma studio` mostra tabelas vazias

**Critérios de aceite técnica:** 0 warnings do TS strict, 0 erros de ESLint, cobertura ≥ 60% nos arquivos criados.

---

## 🛍️ Sprint 1 — Catálogo e Detalhe de Produto (5–6 dias)

**Objetivo:** usuário vê vitrine, filtra, abre produto, vê galeria e variantes.

### 🏛️ Arquitetura

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 1.A1 | Schema Zod `productSchema` | `productSchema.parse()` aceita válido, rejeita inválido | `features/catalog/schema.ts` |
| 1.A2 | Repository `productRepository` (findAll, findBySlug, findByFilters) | Mock do Prisma, testa queries | `lib/repositories/product.ts` |
| 1.A3 | Route `GET /api/products` com paginação, filtros e busca | Teste de integração: 200 com filtros, 400 com query inválida | Implementar |
| 1.A4 | Route `GET /api/products/[slug]` | 200 para slug existente, 404 para inexistente | Implementar |
| 1.A5 | Hook `useProducts(filters)` com TanStack Query | Teste com MSW: retorna dados, lida com erro | `features/catalog/hooks.ts` |
| 1.A6 | Hook `useProduct(slug)` | Teste com MSW | Implementar |
| 1.A7 | Seed script com 30 produtos fictícios | — | `prisma/seed.ts` |

### 🎨 Design

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 1.D1 | Molecule `<ProductCard>` | Renderiza imagem, nome, preço; clica → dispara onClick; mostra badge "low-stock" se estoque < 5 | Implementar |
| 1.D2 | Molecule `<FilterGroup>` (categoria, preço-range, tamanho, cor) | Mudança dispara `onChange` com valores esperados | Implementar |
| 1.D3 | Organism `<ProductGrid>` | Renderiza N cards, mostra skeleton enquanto loading, empty state se vazio | Implementar |
| 1.D4 | Organism `<Header>` com logo, busca, ícones carrinho/favoritos | Busca com debounce dispara navegação; ícones mostram badge de contagem | Implementar |
| 1.D5 | Molecule `<ProductGallery>` com zoom + thumbnails | Clicar thumb muda imagem principal; keyboard arrows funcionam | Implementar |
| 1.D6 | Molecule `<VariantSelector>` (tamanho, cor) | Seleção atualiza estado, desabilita variantes sem estoque | Implementar |
| 1.D7 | Página `/produtos` (listagem) | Renderiza grid, filtros aplicam via URL searchParams | Implementar |
| 1.D8 | Página `/produtos/[slug]` (detalhe) | SSR com metadata dinâmica; botões "Adicionar ao carrinho" e "Experimentar" | Implementar |

### ✅ Review

**Checklist:**
- [ ] Vitrine lista produtos com filtros e busca funcionando
- [ ] URL reflete filtros (compartilhável)
- [ ] Detalhe do produto carrega via SSR (ver `view-source`)
- [ ] `<ProductCard>` passa em todos os testes de acessibilidade (Lighthouse ≥ 95)
- [ ] Imagens otimizadas com `next/image`
- [ ] Skeleton aparece durante carregamento
- [ ] Empty state ("Nenhum produto encontrado") implementado
- [ ] Testes de integração cobrindo `GET /api/products` com e sem filtros
- [ ] Cobertura de `features/catalog/` ≥ 80%

**Teste manual:** filtrar por "vestidos" + preço < R$ 200 → URL `?category=vestidos&maxPrice=200`, grid atualiza sem reload.

---

## 🛒 Sprint 2 — Carrinho e Favoritos (4–5 dias)

**Objetivo:** usuário adiciona/remove itens do carrinho e favorita produtos, tudo persistente.

### 🏛️ Arquitetura

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 2.A1 | Store Zustand `useCartStore` com persist | Testes: `addItem` incrementa qty se variante já existe, `removeItem` remove, `totalCents` calcula certo | `stores/cart.ts` |
| 2.A2 | Store Zustand `useWishlistStore` com persist | `toggle`, `has(productId)`, `clear` | `stores/wishlist.ts` |
| 2.A3 | Routes `POST/GET/PATCH/DELETE /api/cart` | Testes de integração com user autenticado | Implementar |
| 2.A4 | Routes `POST/DELETE /api/wishlist` | Idem | Implementar |
| 2.A5 | Hook `useSyncCart()` — merge local (guest) + servidor ao logar | Teste: conflito de quantidades resolve somando | Implementar |
| 2.A6 | Função `calculateCartTotal(items)` | Testes: zero, desconto por cupom, arredondamento | Implementar |

### 🎨 Design

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 2.D1 | Molecule `<QuantityStepper>` | Incremento/decremento, respeita min=1 e max=estoque | Implementar |
| 2.D2 | Molecule `<CartItem>` | Renderiza produto, permite mudar qty e remover | Implementar |
| 2.D3 | Molecule `<WishlistButton>` | Toggle com animação heart fill; estado persiste após reload | Implementar |
| 2.D4 | Organism `<CartDrawer>` (Sheet lateral) | Abre ao clicar no ícone do header, lista itens, CTA "Finalizar" | Implementar |
| 2.D5 | Organism `<WishlistPanel>` (página `/favoritos`) | Grid de produtos favoritos, empty state | Implementar |
| 2.D6 | Mini-badge de contagem no ícone do header | Atualiza live ao adicionar item | Implementar |
| 2.D7 | Toast de confirmação ao adicionar (sonner) | "Produto adicionado · Ver carrinho" | Implementar |

### ✅ Review

**Checklist:**
- [ ] Carrinho persiste após reload (guest = localStorage, logado = DB)
- [ ] Ao logar como usuário existente, carrinho local merge com carrinho do DB
- [ ] Badge de contagem no header atualiza em tempo real
- [ ] Favoritar funciona sem login (local) e sincroniza ao logar
- [ ] `<CartDrawer>` acessível (ESC fecha, focus trap, `aria-modal`)
- [ ] Cobertura de `stores/` ≥ 90%
- [ ] Edge cases testados: adicionar produto sem estoque, variante inativa, quantidade > estoque

**Teste manual (crítico):** adicionar 3 itens como guest → fazer login → itens aparecem no carrinho do servidor.

---

## 🪞 Sprint 3 — Espelho Mágico (6–7 dias)

**Objetivo:** usuário envia foto, seleciona produto, recebe imagem composta pela IA.

### 🏛️ Arquitetura

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 3.A1 | Cliente Gemini `lib/ai/gemini-client.ts` | Teste com mock: envia multimodal prompt, retorna base64 | Wrapper sobre `@google/genai` |
| 3.A2 | Serviço `tryOnService.compose(userPhotoUrl, productId)` | Mock do Gemini + Prisma: cria `TryOn` com status PROCESSING, chama IA, atualiza para DONE | `lib/ai/tryon-service.ts` |
| 3.A3 | Route `POST /api/tryon/upload` | Teste: valida formato (JPG/PNG), tamanho máx 5MB, salva em R2, retorna URL assinada | Implementar |
| 3.A4 | Route `POST /api/tryon/compose` | Teste: valida payload, aplica rate limit, chama service, retorna URL resultado | Implementar |
| 3.A5 | Rate limiter com Upstash Redis | Testes: permite até limite, bloqueia além | `lib/ratelimit.ts` |
| 3.A6 | Cache de resultados por hash(userPhotoId+productId) | Hit retorna URL sem chamar Gemini; miss chama e salva | Implementar |
| 3.A7 | Job de limpeza (cron) — deleta fotos de usuário > 24h | Teste: mock de data, confirma delete de R2 e DB | Implementar via Vercel Cron |
| 3.A8 | Validação server-side: rosto detectado na foto | Mock de classifier: rejeita sem rosto, aceita com | Usar `@mediapipe/tasks-vision` ou chamada extra ao Gemini |

**Prompt composto (template):**

```ts
const TRYON_PROMPT = (category: string) => `
You are a photorealistic virtual try-on system.

Compose a single output image:
- Take the PERSON from IMAGE_1 (preserve face, body, pose, skin tone).
- Take the GARMENT from IMAGE_2 (preserve color, pattern, fabric texture, silhouette).
- Dress the person with that garment naturally, respecting anatomy and drape.
- Background: soft studio neutral, no distractions.

Constraints:
- Do NOT alter the person's identity or face.
- Do NOT add extra accessories.
- Garment category hint: ${category}.

Output: one realistic image, 1024x1536, aspect 2:3.
`;
```

### 🎨 Design

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 3.D1 | Molecule `<UploadZone>` drag-and-drop | Aceita drop de imagem, rejeita outros tipos, mostra preview | Implementar |
| 3.D2 | Molecule `<MirrorTips>` — dicas para boa foto | Renderiza lista fixa com ilustrações (fundo liso, luz natural, corpo inteiro) | Implementar |
| 3.D3 | Organism `<MirrorComposer>` — orquestra upload → seleção → resultado | Máquina de estados: `idle \| uploading \| ready \| composing \| done \| error` | Implementar com `useReducer` ou XState |
| 3.D4 | Componente `<ResultViewer>` — antes/depois com slider | Slider horizontal compara foto original × composta | Implementar |
| 3.D5 | Organism `<LookGallery>` — histórico de composições da sessão | Grid de thumbs, clicar reabre no ResultViewer | Implementar |
| 3.D6 | Skeleton animado específico do compose (silhueta "brilhando") | Renderiza por ≥ 2s antes de mostrar resultado | Implementar com Framer Motion |
| 3.D7 | Página `/espelho` | Combina tudo; CTA "Adicionar ao carrinho" no resultado | Implementar |
| 3.D8 | Modal de consentimento LGPD antes do upload | Checkbox obrigatório: "Autorizo o uso temporário da minha foto (24h)" | Implementar |

### ✅ Review

**Checklist:**
- [ ] Upload aceita JPG/PNG até 5MB; rejeita outros
- [ ] Rate limit bloqueia 6ª tentativa na mesma hora (guest)
- [ ] Cache retorna resultado em < 200ms na 2ª tentativa com mesma foto+produto
- [ ] Fotos de usuário deletadas do R2 após 24h (verificar via cron log)
- [ ] Modal LGPD aparece antes do upload
- [ ] Consentimento registrado no banco (tabela auditoria)
- [ ] Loading state ≥ 2s com animação (para não dar impressão de "não fez nada")
- [ ] Fallback: se Gemini retorna erro, mostra card "Tente outra foto" com dicas
- [ ] Custo por composição monitorado (log + dashboard)
- [ ] Cobertura de `lib/ai/` ≥ 85%

**Teste manual (crítico):** upload + seleção de 3 produtos diferentes, comparar qualidade das composições. Ajustar prompt se necessário.

**⚠️ Considerações éticas e regulatórias:**
- Incluir aviso claro: "Imagem gerada por IA, resultado pode variar do produto real"
- Não armazenar foto do usuário além de 24h (LGPD Art. 15)
- Logar consentimento com timestamp
- Fotos não alimentam treinamento (deixar explícito na política de privacidade)

---

## 🔐 Sprint 4 — Autenticação e Checkout (5–6 dias)

**Objetivo:** usuário se cadastra, faz login, finaliza compra via Mercado Pago.

### 🏛️ Arquitetura

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 4.A1 | Setup NextAuth v5 com Email + Google | Teste: session callback retorna user com role | `lib/auth.ts` |
| 4.A2 | Middleware de proteção de rotas (`/admin/*`, `/checkout`) | Teste: redirect se não autenticado | `middleware.ts` |
| 4.A3 | Schema Zod `addressSchema` + `checkoutSchema` | Testes: CEP inválido, UF inválido | Implementar |
| 4.A4 | Route `POST /api/checkout` — cria preferência Mercado Pago | Mock MP SDK: retorna `init_point`, cria `Order` com status PENDING | Implementar |
| 4.A5 | Route `POST /api/webhooks/mp` — recebe notificação de pagamento | Teste: valida assinatura, atualiza Order para PAID, decrementa estoque | Implementar |
| 4.A6 | Função `reserveStock(variantId, qty)` com transação Prisma | Teste: não permite negativo, rollback em erro | Implementar |
| 4.A7 | Envio de email de confirmação (Resend) | Mock: chamado com template correto | Implementar |

### 🎨 Design

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 4.D1 | Molecule `<AuthForm>` (login + cadastro) | Validação RHF+Zod, submit, estados de loading/erro | Implementar |
| 4.D2 | Botão `<GoogleSignInButton>` | Dispara `signIn('google')` | Implementar |
| 4.D3 | Organism `<CheckoutStepper>` (3 passos: endereço, revisão, pagamento) | Navegação entre passos, validação por etapa | Implementar |
| 4.D4 | Molecule `<AddressForm>` com auto-complete de CEP (ViaCEP) | Preenche cidade/UF ao digitar CEP válido | Implementar |
| 4.D5 | Organism `<OrderSummary>` | Lista itens, subtotal, frete, total | Implementar |
| 4.D6 | Página `/checkout/sucesso` | Mostra número do pedido, CTA "Continuar comprando" | Implementar |
| 4.D7 | Página `/conta/pedidos` | Lista pedidos do usuário com status | Implementar |

### ✅ Review

**Checklist:**
- [ ] Login com Google funciona end-to-end
- [ ] Login com email envia magic link
- [ ] Middleware protege `/admin` e `/checkout`
- [ ] Checkout cria preferência MP e redireciona para sandbox
- [ ] Webhook do MP atualiza Order corretamente (testar via `ngrok` ou deploy preview)
- [ ] Assinatura do webhook validada (segurança)
- [ ] Estoque decrementa apenas após pagamento confirmado
- [ ] Email de confirmação enviado após PAID
- [ ] Não é possível finalizar checkout com variante sem estoque
- [ ] Cobertura de `lib/payments/` ≥ 90%

**Teste manual (crítico):** compra completa no sandbox MP com PIX e cartão.

---

## 🛠️ Sprint 5 — Admin e Polimento (5–6 dias)

**Objetivo:** admin gerencia catálogo; app recebe ajustes finais de qualidade.

### 🏛️ Arquitetura

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 5.A1 | RBAC helper `requireAdmin()` | Teste: usuário comum → 403; admin → ok | Implementar |
| 5.A2 | Routes CRUD `POST/PATCH/DELETE /api/admin/products` | Testes de integração com admin autenticado | Implementar |
| 5.A3 | Upload de imagens de produto para R2 | Mock R2: recebe arquivo, retorna URL | Implementar |
| 5.A4 | Route `GET /api/admin/orders` com filtros de status | Teste | Implementar |
| 5.A5 | Observabilidade: Sentry + PostHog | Evento: `tryon_completed`, `purchase_completed` | Implementar |
| 5.A6 | E2E Playwright — 3 fluxos críticos | `navegar → favoritar`, `tryon → adicionar ao carrinho`, `checkout completo` | Implementar |

### 🎨 Design

| # | Task | Teste (antes) | Implementação |
|---|---|---|---|
| 5.D1 | Template `<AdminLayout>` com sidebar | Links ativos marcados, colapsável | Implementar |
| 5.D2 | Organism `<ProductTable>` (sort, paginação, search) | Sort por coluna, paginação funciona | TanStack Table |
| 5.D3 | Organism `<ProductForm>` (create/edit) | Validação, upload múltiplo de imagens, variantes dinâmicas | Implementar |
| 5.D4 | Organism `<OrderList>` | Filtro por status, expand de detalhes | Implementar |
| 5.D5 | Página `/admin` — dashboard com KPIs | Gráficos (vendas, try-ons, top produtos) com Recharts | Implementar |
| 5.D6 | Dark mode toggle global | Persiste preferência, respeita `prefers-color-scheme` | Implementar |
| 5.D7 | Auditoria de acessibilidade completa | Lighthouse ≥ 95 em todas páginas | Corrigir issues |
| 5.D8 | Otimização de imagens e Core Web Vitals | LCP < 2.5s, CLS < 0.1 | Ajustes |

### ✅ Review

**Checklist final:**
- [ ] Admin cria/edita/deleta produto com múltiplas imagens e variantes
- [ ] Apenas usuários `ADMIN` acessam `/admin`
- [ ] Dashboard mostra métricas reais
- [ ] Sentry captura erros em prod
- [ ] PostHog registra eventos-chave (funnel análise)
- [ ] 3 fluxos E2E rodam verdes no CI
- [ ] Lighthouse Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95
- [ ] Dark mode funciona em todas páginas
- [ ] `.env.example` completo e documentado
- [ ] README com instruções de setup local e deploy
- [ ] Vídeo de 2min demonstrando o produto

---

## 6. Regras de negócio

1. **Preço em centavos (`priceCents: Int`)** — nunca `Float` para dinheiro
2. **Estoque decrementa apenas em `OrderStatus = PAID`** — reserva otimista no checkout
3. **Variante inativa/sem estoque** — não exibir botão "Adicionar ao carrinho"
4. **Try-on para guest** — limite de 5/hora por IP
5. **Fotos de usuário** — TTL 24h, deletadas automaticamente
6. **Wishlist** — sem limite; carrinho com máx 50 itens distintos
7. **Admin** — apenas quem tem `role=ADMIN` no DB (criado manualmente no seed ou via promoção)

## 7. Edge cases e erros

| Cenário | Tratamento |
|---|---|
| Produto fica sem estoque enquanto no carrinho | Aviso no carrinho; bloqueia checkout daquele item |
| Gemini retorna timeout | Retry 1x, depois mostra erro amigável com botão "Tentar outra foto" |
| Webhook MP chega duas vezes | Idempotência via `paymentId` único |
| Usuário faz upload de arquivo corrompido | Validação server-side via Sharp; retorna 400 |
| Foto não tem rosto detectável | Retorna 422 com mensagem "Use uma foto com seu corpo visível" |
| Carrinho de guest conflita com logado | Merge: soma quantidades, respeita estoque |
| Variante deletada depois de favoritar | Mostra card com badge "Indisponível" |

## 8. LGPD e ética

- Banner de cookies com opt-in granular
- Política de privacidade clara sobre: fotos (TTL 24h), dados pagamento (processados pelo MP, não armazenados), email marketing (opt-in)
- Direito de deleção: endpoint `DELETE /api/account` apaga dados em 72h
- Aviso visível no Espelho Mágico: **"Imagem gerada por IA — resultado pode diferir do produto real"**
- DPO de contato: email no rodapé

## 9. Pós-MVP (backlog)

- Filtro "ver como fica em mim" — aplica try-on em batch em todos produtos favoritados
- Recomendações por IA baseadas em histórico de try-on
- Sistema de reviews com fotos
- Cupons e programa de fidelidade
- Multi-loja (whitelabel)
- App mobile (Expo + mesma API)
- Pagamento por Pix via QR dinâmico sem Mercado Pago

---

# 🤖 Prompts de Vibe Coding prontos

Copie e cole diretamente no Claude Code, Cursor, v0 ou Lovable. Cada prompt é **self-contained** — inclui contexto, stack, requisitos e formato de saída.

## Prompt 1 — Setup inicial (Sprint 0)

```
Crie um projeto Next.js 15 com App Router, TypeScript strict mode e Tailwind CSS.

Contexto: E-commerce de moda com funcionalidade de try-on virtual por IA.

Setup necessário:
- Next.js 15 (App Router), TypeScript 5 strict
- Tailwind CSS + shadcn/ui (init)
- Vitest + @testing-library/react + jsdom + MSW
- ESLint + Prettier + Husky + lint-staged (pre-commit roda lint + test)
- Prisma + PostgreSQL com schema inicial (User, Product, Variant, Image)
- GitHub Actions CI (lint + test + build)
- Estrutura de pastas:
  src/
    app/ (shop, auth, admin, api)
    components/ (ui, atoms, molecules, organisms, templates)
    features/ (catalog, cart, wishlist, tryon, checkout, admin)
    lib/ (prisma, auth, ai, payments, storage, utils)
    hooks/, stores/, types/, tests/

Design tokens Tailwind:
- Paleta: brand (terracota #c2410c), neutral (off-white quente), success/danger
- Fontes: Fraunces (display) + Inter (body)
- Radius: card=16px, pill=full

Entregue:
1. Código do projeto inicializado
2. Arquivos de config (tsconfig, tailwind.config, vitest.config, .eslintrc)
3. Schema Prisma com User/Product/Variant/Image
4. Teste unitário de exemplo passando (`formatPrice` e `slugify`)
5. README com passos de setup local

Siga TDD: escreva os testes antes da implementação das funções utilitárias.
```

## Prompt 2 — Catálogo (Sprint 1)

```
Implemente o catálogo de produtos do e-commerce "Moda Mirror".

Stack: Next.js 15 App Router, TypeScript strict, Tailwind, shadcn/ui, Prisma, TanStack Query, Zod.

Requisitos:
1. Route GET /api/products com filtros (category, minPrice, maxPrice, size, color, q) e paginação
2. Route GET /api/products/[slug] com inclusão de variants e images
3. Hooks useProducts(filters) e useProduct(slug) com TanStack Query
4. Componentes:
   - Atom <Price> (formatação BRL, desconto opcional)
   - Atom <Badge variant="sale|new|low-stock">
   - Molecule <ProductCard> com imagem, nome, price, badge
   - Molecule <FilterGroup> (categoria, range preço, tamanho, cor)
   - Organism <ProductGrid> com skeleton e empty state
   - Molecule <ProductGallery> com thumbnails e zoom
   - Molecule <VariantSelector> (desabilita sem estoque)
5. Páginas /produtos (listagem com filtros via URL searchParams) e /produtos/[slug] (SSR)

TDD obrigatório:
- Para cada hook: teste com MSW simulando resposta da API
- Para cada componente visual: teste de renderização + interação (clique, hover)
- Para routes: testes de integração (200, 400, 404)

Acessibilidade: labels, aria-attrs, navegação por teclado.

Schema Product já existe no Prisma. Use seed.ts com 30 produtos fictícios de moda brasileira (vestidos, camisas, calças) com múltiplas variantes.

Entregue: código completo, testes rodando, seed populado.
```

## Prompt 3 — Carrinho e Favoritos (Sprint 2)

```
Implemente carrinho e wishlist persistentes para o e-commerce Moda Mirror.

Stack: Next.js 15, TypeScript, Zustand (com persist middleware), TanStack Query, Prisma.

Requisitos:
1. Store Zustand useCartStore:
   - Estado: items (variantId, quantity, productSnapshot)
   - Actions: addItem, removeItem, updateQuantity, clear
   - Computeds: totalItems, totalCents
   - Persist em localStorage (guest) + sync com /api/cart (logado)

2. Store Zustand useWishlistStore: toggle, has, clear, persist

3. Routes /api/cart (GET, POST, PATCH, DELETE) e /api/wishlist (POST, DELETE)
   - Protegidas (NextAuth): requerem usuário autenticado
   - Validação Zod

4. Hook useSyncCart() que faz merge do carrinho local com o do servidor ao logar:
   - Soma quantidades de variantes iguais
   - Respeita limite de estoque
   - Roda uma vez por sessão

5. Componentes:
   - Molecule <QuantityStepper> (min=1, max=estoque)
   - Molecule <CartItem> (imagem, nome, variante, preço, stepper, remover)
   - Molecule <WishlistButton> (toggle com animação heart)
   - Organism <CartDrawer> (Sheet lateral, lista itens, total, CTA checkout)
   - Organism <WishlistPanel> (grid de favoritos, empty state)
   - Badge de contagem no header (atualiza live)
   - Toast sonner ao adicionar ("Produto adicionado · Ver carrinho")

TDD:
- Testes das stores Zustand (ações e computeds)
- Teste do useSyncCart com mock do fetch
- Testes dos componentes (interação + a11y)

Edge cases obrigatórios:
- Adicionar produto sem estoque → toast de erro, não adiciona
- Variante inativa no carrinho → mostra badge "Indisponível", bloqueia checkout
- Login: merge de carrinho guest + servidor sem duplicar
```

## Prompt 4 — Espelho Mágico (Sprint 3)

```
Implemente o "Espelho Mágico" — feature de virtual try-on usando Gemini 2.5 Flash Image.

Stack: Next.js 15, TypeScript, @google/genai, Upstash Redis (rate limit + cache), Cloudflare R2 (storage), Sharp (processamento), Framer Motion.

Fluxo:
1. Usuário acessa /espelho
2. Modal de consentimento LGPD (checkbox obrigatório)
3. Upload de foto (drag-and-drop) → POST /api/tryon/upload
4. Seleção de produto do catálogo
5. POST /api/tryon/compose → chama Gemini → retorna URL da imagem composta
6. ResultViewer com slider antes/depois
7. CTA "Adicionar ao carrinho" no resultado

Requisitos técnicos:
- Validação server: formato (JPG/PNG), tamanho máx 5MB, contém rosto
- Rate limit: 5 compose/hora por IP (guest), 30/hora por user
- Cache: hash(userPhotoId + productId) → URL resultado (Redis)
- TTL: fotos de usuário deletadas em 24h (Vercel Cron)
- Fallback: retry 1x em timeout, depois erro amigável com dicas
- Log de custo por composição

Prompt para Gemini (exemplo):
"You are a photorealistic virtual try-on system. Compose a single output image: take the PERSON from IMAGE_1 (preserve face, body, pose) and dress them with the GARMENT from IMAGE_2 (preserve color, texture, silhouette). Neutral studio background. Category: {category}. Output: 1024x1536."

Componentes:
- Molecule <UploadZone> (drag-drop, preview, validação)
- Molecule <MirrorTips> (dicas para boa foto)
- Organism <MirrorComposer> (máquina de estados: idle|uploading|ready|composing|done|error)
- Componente <ResultViewer> com slider comparativo
- Organism <LookGallery> (histórico da sessão)
- Skeleton animado (silhueta brilhando) com Framer Motion

TDD obrigatório:
- lib/ai/gemini-client.ts: mock do SDK, testa wrapper
- lib/ai/tryon-service.ts: mock do Gemini + Prisma, testa fluxo completo
- Routes: integration tests com MSW
- Rate limiter: testes unitários
- MirrorComposer: testes da máquina de estados

Segurança e ética:
- Validar consentimento antes de qualquer upload
- Aviso "Imagem gerada por IA, resultado pode variar"
- Não armazenar fotos além de 24h
- Logar consentimento com timestamp no DB
```

## Prompt 5 — Checkout com Mercado Pago (Sprint 4)

```
Implemente autenticação (NextAuth v5) e checkout com Mercado Pago no e-commerce Moda Mirror.

Stack: Next.js 15, TypeScript, NextAuth v5 (Auth.js), Mercado Pago SDK, Prisma, Resend (email).

Auth:
- NextAuth v5 com providers: Google OAuth + Email (magic link via Resend)
- Session callback inclui user.role
- Middleware protege /admin/* e /checkout
- Callbacks: signIn, session, jwt

Checkout (3 passos via stepper):
1. Endereço (com auto-complete de CEP via ViaCEP)
2. Revisão do pedido
3. Redirecionamento para Mercado Pago (preferência criada no backend)

Routes:
- POST /api/checkout: valida carrinho, cria Order(status=PENDING), cria preferência MP, retorna init_point
- POST /api/webhooks/mp: valida assinatura, atualiza Order(status=PAID), decrementa estoque em transação, envia email

Regras:
- Estoque decrementa apenas em PAID
- Idempotência no webhook (paymentId único)
- Reserva otimista de estoque no checkout

Componentes:
- Molecule <AuthForm> (login/cadastro com RHF + Zod)
- Botão <GoogleSignInButton>
- Organism <CheckoutStepper>
- Molecule <AddressForm> com CEP auto-complete
- Organism <OrderSummary>
- Página /checkout/sucesso
- Página /conta/pedidos

TDD:
- Schemas Zod: addressSchema, checkoutSchema (testes de válido/inválido)
- Mock do MP SDK: checkout cria preferência com payload correto
- Webhook: testa validação de assinatura, atualização de status, rollback em erro
- E2E (Playwright): fluxo completo em sandbox

Emails:
- Template de confirmação de pedido (Resend)
- Template de magic link

Variáveis de ambiente:
- AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET
- MERCADO_PAGO_ACCESS_TOKEN, MERCADO_PAGO_WEBHOOK_SECRET
- RESEND_API_KEY
```

## Prompt 6 — Admin e Observabilidade (Sprint 5)

```
Implemente o painel administrativo e camada de observabilidade do Moda Mirror.

Stack: Next.js 15, TypeScript, TanStack Table, Recharts, Sentry, PostHog, Playwright.

Admin (/admin):
- Layout com sidebar (Dashboard, Produtos, Pedidos, Clientes)
- Dashboard com KPIs (vendas/mês, top produtos, try-ons realizados, ticket médio) via Recharts
- CRUD de produtos:
  - Tabela com sort, paginação, busca (TanStack Table)
  - Form de create/edit com upload múltiplo de imagens (R2) e variantes dinâmicas
  - Validação Zod (productSchema)
- Gestão de pedidos: lista com filtro por status, detalhes expandíveis

RBAC:
- Helper requireAdmin() que retorna 403 se user.role !== ADMIN
- Middleware já protege /admin/*
- Testar com usuário comum → bloqueado

Routes:
- POST/PATCH/DELETE /api/admin/products
- POST /api/admin/upload (multipart → R2)
- GET /api/admin/orders com filtros

Observabilidade:
- Sentry: captura erros em todas routes e componentes (ErrorBoundary)
- PostHog: eventos-chave (product_viewed, added_to_cart, tryon_started, tryon_completed, checkout_started, purchase_completed)
- Dashboard PostHog: funil de conversão

E2E (Playwright, 3 fluxos):
1. Navegar vitrine → favoritar → remover favorito
2. Upload foto → compor try-on → adicionar ao carrinho
3. Adicionar ao carrinho → login → checkout completo (sandbox MP)

TDD:
- requireAdmin(): teste com user comum (403) e admin (ok)
- Route handlers: testes de integração
- ProductForm: validação, upload, variantes dinâmicas
- Dark mode: persiste em localStorage, respeita prefers-color-scheme

Finalização:
- Lighthouse audit (Performance ≥ 90, A11y ≥ 95, SEO ≥ 95)
- Otimização de imagens (next/image, sizes, priority)
- README final com setup, deploy (Vercel), variáveis .env
- .env.example completo e documentado
```

---

# 📦 Checklist final do projeto (fim do Sprint 5)

- [ ] 6 sprints concluídos
- [ ] Cobertura de testes ≥ 80% em `lib/` e `features/`
- [ ] 3 fluxos E2E verdes no CI
- [ ] Lighthouse ≥ 90/95/95 (Performance/A11y/SEO)
- [ ] Sentry e PostHog configurados em produção
- [ ] Deploy em Vercel com domínio próprio
- [ ] LGPD compliance verificada (política, consentimento, TTL de fotos)
- [ ] README e documentação completos
- [ ] Vídeo de demo gravado
- [ ] Backlog pós-MVP registrado

---

**Versão:** 1.0 · Spec gerada por vibe-coding-architect
**Autor:** Antonio
**Próximo passo recomendado:** abrir o Prompt 1 no Claude Code e começar o Sprint 0.
