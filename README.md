# Academia Oficial Fit — site e painel

Demonstração de site para a **Academia Oficial Fit** (Rua João Bernardo Filho, 31 – Jardim Nazareth, Marília – SP), com painel administrativo opcional.

> **Site de demonstração:** está com `noindex` e avisa no rodapé que não é o site oficial. Para publicar de verdade, mude `demonstracao` para `false` em `src/config/academia.ts`.

## Adaptar para outra academia

1. Edite **`src/config/academia.ts`**: nome, logotipo, cores, endereço, contatos, horários, modalidades, planos, textos, mensagens e SEO.
2. Troque os arquivos de **`public/academia/`** (fotos e logotipo).

Os componentes leem tudo desse arquivo. Textos fixos que servem a qualquer academia (rótulos de botões, política de privacidade) continuam nos componentes; revise a política.

**Tecnologias:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Base UI), Lucide, Motion, Supabase (banco, login e arquivos) e Vercel.

> Antes de publicar, leia **[PENDENCIAS.md](PENDENCIAS.md)**. Ali estão as informações que a academia ainda precisa confirmar. Preços, professores, depoimentos e comodidades não confirmados ficam **ocultos** até alguém marcar “Publicado” no painel.

---

## 1. Rodar no computador

Requisitos: Node.js 20.9 ou mais recente.

```bash
npm install
cp .env.example .env.local   # no Windows: copy .env.example .env.local
npm run dev                  # http://localhost:3000 (use -- -p 3001 para outra porta)
```

O site funciona **sem nenhuma variável configurada**. Nesse modo ele usa o conteúdo de `src/config/academia.ts`, e os formulários enviam tudo pelo WhatsApp. Para ter o painel, os pedidos salvos e as estatísticas, configure o Supabase.

Outros comandos:

| Comando | O que faz |
| --- | --- |
| `npm run build` | Gera a versão de produção (também confere os tipos) |
| `npm run start` | Roda a versão de produção localmente |
| `npm run lint` | Verifica o código com o ESLint |

## 2. Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com). Escolha a região São Paulo (`sa-east-1`).
2. Abra **SQL Editor**, cole o conteúdo de `supabase/migrations/0001_init.sql` e execute. Isso cria:
   - as tabelas;
   - as regras de acesso (RLS);
   - a função `is_admin()`;
   - a validação de cupons;
   - o bucket de fotos `media`.
3. Em **Project Settings → API**, copie a *Project URL* e a chave *anon public* para `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - **Nunca** use a chave `service_role` no site.
4. Em **Authentication → Users → Add user**, crie o usuário do proprietário com e-mail e senha forte. Em **Authentication → Providers → Email**, desative “Allow new users to sign up”.
5. Cadastre esse usuário como administrador no SQL Editor:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'email-do-proprietario@exemplo.com';
   ```

6. Reinicie o servidor e acesse `/admin/login`. No primeiro acesso, clique em **Importar conteúdo inicial**.

### Segurança

- **O que um visitante pode fazer no banco:** ler o conteúdo marcado como publicado e *inserir* pedidos, contatos e eventos de estatística. Não pode ler nem alterar nada além disso.
- **Quem lê os dados pessoais:** só usuários cadastrados em `admins` leem pedidos e contatos (RLS).
- **Proteção do painel `/admin`:**
  - o `src/proxy.ts` exige login;
  - cada página e ação do servidor confere `is_admin()` de novo;
  - o banco aplica as mesmas regras.
- **Cupons:** a lista completa nunca vai para o navegador. A validação usa a função `check_coupon`.
- **Formulários:** validados no navegador e no servidor (zod), com campo anti-robô. Pedidos repetidos e datas passadas são bloqueados no servidor e no banco.
- **O que fica no navegador:** nenhum dado pessoal. Ficam só a escolha de cookies e, durante a visita, a origem do acesso e um código anônimo.

## 3. Publicar na Vercel

1. Envie o projeto para um repositório no GitHub.
2. Em [vercel.com](https://vercel.com) → **Add New → Project**, importe o repositório. O framework Next.js é detectado sozinho.
3. Em **Settings → Environment Variables**, cadastre as variáveis do `.env.example`.
4. Faça o deploy. Em **Settings → Domains**, conecte o domínio e atualize `NEXT_PUBLIC_SITE_URL`.
5. No Supabase, em **Authentication → URL Configuration**, coloque o domínio em *Site URL*.

## 4. Editar o conteúdo

Pelo painel (`/admin`):

| Área | O que editar |
| --- | --- |
| Visão geral | Visitantes, cliques no WhatsApp, pedidos, planos mais procurados, origem do tráfego e conversão |
| Visitas e aulas | Pedidos do formulário: confirmar, marcar como realizada ou cancelar, responder pelo WhatsApp, exportar CSV, excluir a pedido do titular |
| Interessados | Contatos, indicações e campanhas, com status e exportação CSV |
| Textos e nota Google | Título e subtítulo da abertura, “Nossa academia”, destaques, comodidades, Wellhub/TotalPass, aula experimental, logo e nota do Google |
| Horários | Funcionamento por dia da semana com até dois períodos por dia (o site mostra “aberto/fechado agora” e o próximo horário) |
| Feriados e horários especiais | Datas que alteram o funcionamento; aparecem também no aviso do topo |
| Planos | Valores (vazio = “Consultar valores pelo WhatsApp”), benefícios, condições, destaque |
| Modalidades | Texto, foto e horários das turmas (formato `seg 07:00-08:00`) |
| Professores | A seção só aparece quando há professor publicado |
| Galeria e estrutura | Envio e guarda de fotos, vídeos (.mp4) e tour 360°. A seção "Estrutura" está fora da página inicial a pedido; para mostrá-la de novo, volte a incluir `<Gallery items={content.gallery} />` em `src/app/(site)/page.tsx` e o item `/#estrutura` em `src/lib/nav.ts` |
| Perguntas frequentes | Só aparecem as publicadas e com resposta |
| Avaliações | Comentários reais e autorizados |
| Campanhas, Cupons, Avisos do topo, Blog, Eventos | Marketing e comunicação |
| QR Code | Gera QR Codes rastreáveis para cartazes e panfletos |

As alterações aparecem no site em poucos segundos.

Sem Supabase, edite só `src/config/academia.ts`.

## 5. Integrações

| Integração | Como ativar |
| --- | --- |
| **Google Analytics 4** | Crie a propriedade e coloque o ID em `NEXT_PUBLIC_GA4_ID`. Carrega só após consentimento (Consent Mode v2). Eventos enviados: `whatsapp_click`, `plan_interest`, `trial_request`, `lead`, `cta_click`. Marque `trial_request` e `lead` como conversões no GA4. |
| **Search Console** | Adicione a propriedade, escolha “Tag HTML” e coloque o valor de `content` em `NEXT_PUBLIC_GSC_VERIFICATION`. Envie `https://seudominio/sitemap.xml`. |
| **Meta Pixel** | ID em `NEXT_PUBLIC_META_PIXEL_ID`. Carrega só com consentimento de marketing. Envia `Lead` e `Contact`. |
| **Avaliações do Google** | Preencha `NEXT_PUBLIC_GOOGLE_PLACE_ID` e `GOOGLE_PLACES_API_KEY` (Places API New, chave restrita). A nota, o total e até 5 avaliações recentes passam a vir da API oficial (atualizados a cada 24 h), com o link “Avaliar a academia” abrindo direto o formulário do Google. |
| **Google Agenda, CRM e atendimento** | Configure `TRIAL_WEBHOOK_URL` e `LEAD_WEBHOOK_URL`. Cada pedido é enviado em JSON com o cabeçalho `x-webhook-secret`. Com Make, Zapier, n8n ou Google Apps Script é possível criar eventos na agenda, enviar para um CRM ou abrir conversa numa ferramenta de atendimento. |
| **Instagram** | O site linka o perfil. A API do Instagram exige conta profissional e app aprovado na Meta. Quando houver, as publicações podem entrar na seção Contato. Até lá, divulgue os posts pelo painel (Blog/Avisos). |
| **Wellhub / TotalPass** | Em `convenios`, ou em “Textos” no painel. Com Wellhub ativo aparecem a seção própria e a resposta nas perguntas frequentes. |

### Medir de onde vêm os alunos

O site guarda a origem de cada visita e a envia junto com pedidos e contatos. As origens reconhecidas são:

- parâmetros `utm_source`, `utm_medium` e `utm_campaign`;
- `gclid` (Google Ads) e `fbclid` (Facebook);
- o site de onde a pessoa veio;
- `?src=qr`, para visitas pelo QR Code.

Use links com UTM nos anúncios, por exemplo:

`https://seudominio.com.br/campanhas/verao?utm_source=instagram&utm_medium=paid&utm_campaign=verao`

## 6. Estrutura

```
src/
  app/(site)/           páginas públicas (início, modalidades, campanhas, blog, eventos, indique, privacidade)
  app/admin/            login, configuração e painel (rotas protegidas)
  app/api/              trial (agendamento), lead (contato), track (estatística)
  components/site/      seções e componentes do site
  components/ui/        componentes shadcn/ui
  config/academia.ts    TODOS os dados da academia (edite aqui)
  config/business.ts    atalhos derivados (links, endereço completo)
  content/defaults.ts   conteúdo padrão, montado a partir de academia.ts
  lib/                  conteúdo, horários, WhatsApp, SEO, validação, Supabase
  proxy.ts              proteção de /admin
supabase/migrations/    esquema do banco
```

## 7. Imagens

As fotos atuais são **ilustrativas**, do Unsplash (licença gratuita para uso comercial), salvas em WebP em `public/academia/`. O site informa isso junto das fotos e no rodapé. Ao trocar por fotos reais e autorizadas, mude `imagensIlustrativas` para `false`. O Next entrega cada foto em AVIF/WebP no tamanho certo.

## 8. SEO

Enquanto `demonstracao` for `true`, o site pede para **não** ser indexado (meta robots e cabeçalho `X-Robots-Tag`). Ele já tem:

- metadados e Open Graph;
- dados estruturados `ExerciseGym` (endereço, coordenadas, horários, nota) e `FAQPage`;
- `sitemap.xml` e `robots.txt`, com `/admin` e `/api` bloqueados;
- páginas por modalidade;
- imagens otimizadas (AVIF/WebP);
- fontes locais.

Posicionamento no Google depende de muitos fatores, como o perfil no Google Empresa, as avaliações, a concorrência e o tempo, e não pode ser garantido. Mantenha o Perfil da Empresa no Google atualizado com os mesmos dados do site.
