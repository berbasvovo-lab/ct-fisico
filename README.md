# CT Físico — site e painel

Site institucional da academia **CT Físico** (Av. Maria Fernandes Cavalari, 2022 – Jardim Morumbi, Marília – SP), com painel administrativo para a equipe editar conteúdo e acompanhar pedidos.

**Tecnologias:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Base UI), Lucide, Motion, Supabase (banco, login e arquivos) e Vercel.

> Antes de publicar, leia **[PENDENCIAS.md](PENDENCIAS.md)**. Ali estão as informações que a academia ainda precisa confirmar. Preços, professores, depoimentos e comodidades não confirmados ficam **ocultos** até alguém marcar “Publicado” no painel.

---

## 1. Rodar no computador

Requisitos: Node.js 20.9 ou mais recente.

```bash
npm install
cp .env.example .env.local   # no Windows: copy .env.example .env.local
npm run dev                  # http://localhost:3000
```

O site funciona **sem nenhuma variável configurada**. Nesse modo ele usa o conteúdo padrão de `src/content/defaults.ts`, e os formulários enviam tudo pelo WhatsApp. Para ter o painel, os pedidos salvos e as estatísticas, configure o Supabase.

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
| Horários | Funcionamento por dia da semana (o site mostra “aberto/fechado agora”) |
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

Sem Supabase, edite direto os arquivos:

- `src/content/defaults.ts`: conteúdo;
- `src/config/business.ts`: dados fixos do negócio (telefone, endereço, coordenadas).

## 5. Integrações

| Integração | Como ativar |
| --- | --- |
| **Google Analytics 4** | Crie a propriedade e coloque o ID em `NEXT_PUBLIC_GA4_ID`. Carrega só após consentimento (Consent Mode v2). Eventos enviados: `whatsapp_click`, `plan_interest`, `trial_request`, `lead`, `cta_click`. Marque `trial_request` e `lead` como conversões no GA4. |
| **Search Console** | Adicione a propriedade, escolha “Tag HTML” e coloque o valor de `content` em `NEXT_PUBLIC_GSC_VERIFICATION`. Envie `https://seudominio/sitemap.xml`. |
| **Meta Pixel** | ID em `NEXT_PUBLIC_META_PIXEL_ID`. Carrega só com consentimento de marketing. Envia `Lead` e `Contact`. |
| **Avaliações do Google** | Preencha `NEXT_PUBLIC_GOOGLE_PLACE_ID` e `GOOGLE_PLACES_API_KEY` (Places API New, chave restrita). A nota, o total e até 5 avaliações recentes passam a vir da API oficial (atualizados a cada 24 h), com o link “Avaliar a academia” abrindo direto o formulário do Google. |
| **Google Agenda, CRM e atendimento** | Configure `TRIAL_WEBHOOK_URL` e `LEAD_WEBHOOK_URL`. Cada pedido é enviado em JSON com o cabeçalho `x-webhook-secret`. Com Make, Zapier, n8n ou Google Apps Script é possível criar eventos na agenda, enviar para um CRM ou abrir conversa numa ferramenta de atendimento. |
| **Instagram** | O site linka o perfil. A API do Instagram exige conta profissional e app aprovado na Meta. Quando houver, as publicações podem entrar na seção Contato. Até lá, divulgue os posts pelo painel (Blog/Avisos). |
| **Wellhub / TotalPass** | Ative em “Textos” quando confirmado. A resposta aparece nas perguntas frequentes. |

### Medir de onde vêm os alunos

O site guarda a origem de cada visita e a envia junto com pedidos e contatos. As origens reconhecidas são:

- parâmetros `utm_source`, `utm_medium` e `utm_campaign`;
- `gclid` (Google Ads) e `fbclid` (Facebook);
- o site de onde a pessoa veio;
- `?src=qr`, para visitas pelo QR Code.

Use links com UTM nos anúncios, por exemplo:

`https://ctfisico.com.br/campanhas/verao?utm_source=instagram&utm_medium=paid&utm_campaign=verao`

## 6. Estrutura

```
src/
  app/(site)/           páginas públicas (início, modalidades, campanhas, blog, eventos, indique, privacidade)
  app/admin/            login, configuração e painel (rotas protegidas)
  app/api/              trial (agendamento), lead (contato), track (estatística)
  components/site/      seções e componentes do site
  components/ui/        componentes shadcn/ui
  config/business.ts    dados verificados do negócio
  content/defaults.ts   conteúdo padrão (usado sem banco)
  lib/                  conteúdo, horários, WhatsApp, SEO, validação, Supabase
  proxy.ts              proteção de /admin
supabase/migrations/    esquema do banco
```

## 7. Imagens

As fotos atuais são **ilustrativas**, do Unsplash (licença gratuita para uso comercial). O site informa isso junto das fotos e no rodapé. Troque-as pelas fotos reais da academia no painel (Galeria, Modalidades e Textos) e desmarque “Imagem ilustrativa”. Use somente fotos próprias ou licenciadas.

## 8. SEO

O site já tem:

- metadados e Open Graph;
- dados estruturados `ExerciseGym` (endereço, coordenadas, horários, nota) e `FAQPage`;
- `sitemap.xml` e `robots.txt`, com `/admin` e `/api` bloqueados;
- páginas por modalidade;
- imagens otimizadas (AVIF/WebP);
- fontes locais.

Posicionamento no Google depende de muitos fatores, como o perfil no Google Empresa, as avaliações, a concorrência e o tempo, e não pode ser garantido. Mantenha o Perfil da Empresa no Google atualizado com os mesmos dados do site.
