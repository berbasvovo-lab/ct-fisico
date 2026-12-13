/**
 * Definição das telas de cadastro do painel. Cada recurso vira uma página
 * /admin/<slug> com lista, criação, edição e exclusão.
 * (Somente dados — usado tanto no servidor quanto no navegador.)
 */
export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "list"
  | "date"
  | "datetime"
  | "time"
  | "select"
  | "image"
  | "price"
  | "schedule";

export interface FieldDef {
  name: string; // coluna no banco (snake_case)
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  hint?: string;
  inList?: boolean;
}

export interface ResourceDef {
  slug: string;
  table: string;
  title: string;
  singular: string;
  description: string;
  orderBy: { column: string; ascending: boolean };
  fields: FieldDef[];
}

const published: FieldDef = { name: "published", label: "Publicado no site", type: "boolean", inList: true, hint: "Desmarcado = fica oculto até a confirmação." };
const sort: FieldDef = { name: "sort", label: "Ordem", type: "number", hint: "Menor número aparece primeiro." };
const slug: FieldDef = { name: "slug", label: "Endereço (slug)", type: "text", required: true, hint: "Letras minúsculas e hífens, ex.: treino-funcional." };

export const RESOURCES: ResourceDef[] = [
  {
    slug: "planos",
    table: "plans",
    title: "Planos",
    singular: "plano",
    description: "Preços e condições. Sem valor preenchido, o site mostra “Consultar valores pelo WhatsApp”.",
    orderBy: { column: "sort", ascending: true },
    fields: [
      { name: "name", label: "Nome", type: "text", required: true, inList: true },
      slug,
      { name: "price_cents", label: "Valor (R$)", type: "price", inList: true, hint: "Deixe vazio para “sob consulta”." },
      { name: "price_suffix", label: "Sufixo do valor", type: "text", hint: "Ex.: /mês" },
      { name: "duration_label", label: "Duração", type: "text", inList: true, hint: "Ex.: 3 meses" },
      { name: "benefits", label: "Benefícios", type: "list", hint: "Um por linha." },
      { name: "payment_methods", label: "Formas de pagamento", type: "text" },
      { name: "conditions", label: "Condições de contratação", type: "textarea" },
      { name: "highlight", label: "Destacar como “mais escolhido”", type: "boolean" },
      sort,
      published,
    ],
  },
  {
    slug: "modalidades",
    table: "modalities",
    title: "Modalidades",
    singular: "modalidade",
    description: "Cards da seção Modalidades e páginas /modalidades/<slug>.",
    orderBy: { column: "sort", ascending: true },
    fields: [
      { name: "name", label: "Nome", type: "text", required: true, inList: true },
      slug,
      { name: "summary", label: "Resumo (card)", type: "text", required: true },
      { name: "description", label: "Descrição", type: "textarea" },
      { name: "benefits", label: "Benefícios gerais", type: "list", hint: "Um por linha." },
      { name: "audience", label: "Público recomendado", type: "text" },
      { name: "schedule", label: "Horários das turmas", type: "schedule", hint: "Um por linha: “seg 07:00-08:00”. Vazio = durante o funcionamento." },
      { name: "schedule_note", label: "Observação de horário", type: "text" },
      { name: "image_url", label: "Foto", type: "image" },
      { name: "image_alt", label: "Descrição da foto (acessibilidade)", type: "text" },
      sort,
      published,
    ],
  },
  {
    slug: "professores",
    table: "teachers",
    title: "Professores",
    singular: "professor",
    description: "A seção Professores só aparece no site quando há pelo menos um publicado.",
    orderBy: { column: "sort", ascending: true },
    fields: [
      { name: "name", label: "Nome", type: "text", required: true, inList: true },
      { name: "photo_url", label: "Foto", type: "image" },
      { name: "education", label: "Formação", type: "text", inList: true },
      { name: "registry", label: "Registro profissional (CREF)", type: "text" },
      { name: "specialties", label: "Especialidades", type: "list", hint: "Uma por linha." },
      { name: "schedule", label: "Horários de atendimento", type: "text" },
      { name: "bio", label: "Apresentação", type: "textarea" },
      sort,
      published,
    ],
  },
  {
    slug: "galeria",
    table: "gallery_items",
    title: "Galeria e estrutura",
    singular: "item da galeria",
    description: "Fotos, vídeos e tour 360° da academia, organizados por categoria.",
    orderBy: { column: "sort", ascending: true },
    fields: [
      {
        name: "category",
        label: "Categoria",
        type: "select",
        required: true,
        inList: true,
        options: [
          { value: "fachada", label: "Fachada" },
          { value: "recepcao", label: "Recepção" },
          { value: "musculacao", label: "Musculação" },
          { value: "equipamentos", label: "Equipamentos" },
          { value: "cardio", label: "Cardio" },
          { value: "funcional", label: "Funcional" },
          { value: "vestiarios", label: "Vestiários" },
          { value: "estacionamento", label: "Estacionamento" },
          { value: "ambiente", label: "Ambiente" },
        ],
      },
      {
        name: "type",
        label: "Tipo",
        type: "select",
        required: true,
        options: [
          { value: "image", label: "Foto" },
          { value: "video", label: "Vídeo (arquivo .mp4)" },
          { value: "tour360", label: "Tour 360° (link de incorporação)" },
        ],
      },
      { name: "url", label: "Arquivo ou link", type: "image", required: true },
      { name: "poster_url", label: "Capa (para vídeo/tour)", type: "image" },
      { name: "alt", label: "Descrição (acessibilidade)", type: "text", required: true, inList: true },
      { name: "illustrative", label: "Imagem ilustrativa (não é da academia)", type: "boolean" },
      sort,
      published,
    ],
  },
  {
    slug: "faq",
    table: "faqs",
    title: "Perguntas frequentes",
    singular: "pergunta",
    description: "Só aparecem perguntas publicadas e com resposta preenchida.",
    orderBy: { column: "sort", ascending: true },
    fields: [
      { name: "question", label: "Pergunta", type: "text", required: true, inList: true },
      { name: "answer", label: "Resposta", type: "textarea" },
      sort,
      published,
    ],
  },
  {
    slug: "avaliacoes",
    table: "reviews",
    title: "Avaliações",
    singular: "avaliação",
    description: "Publique somente comentários reais, com autorização do autor.",
    orderBy: { column: "review_date", ascending: false },
    fields: [
      { name: "author", label: "Autor", type: "text", required: true, inList: true },
      { name: "rating", label: "Nota (1 a 5)", type: "number", required: true, inList: true },
      { name: "text", label: "Comentário", type: "textarea", required: true },
      { name: "review_date", label: "Data", type: "date" },
      { name: "source_url", label: "Link da avaliação no Google", type: "text" },
      published,
    ],
  },
  {
    slug: "horarios-especiais",
    table: "special_hours",
    title: "Feriados e horários especiais",
    singular: "horário especial",
    description: "Aparecem na seção Horários e na faixa de avisos do topo nos 7 dias anteriores.",
    orderBy: { column: "date", ascending: true },
    fields: [
      { name: "date", label: "Data", type: "date", required: true, inList: true },
      { name: "note", label: "Motivo", type: "text", inList: true, hint: "Ex.: Feriado de Natal" },
      { name: "closed", label: "Academia fechada", type: "boolean", inList: true },
      { name: "opens", label: "Abre às", type: "time" },
      { name: "closes", label: "Fecha às", type: "time" },
      published,
    ],
  },
  {
    slug: "campanhas",
    table: "campaigns",
    title: "Campanhas e landing pages",
    singular: "campanha",
    description: "Cada campanha vira uma página /campanhas/<slug> para usar em anúncios.",
    orderBy: { column: "starts_at", ascending: false },
    fields: [
      { name: "title", label: "Título", type: "text", required: true, inList: true },
      slug,
      { name: "subtitle", label: "Subtítulo", type: "text" },
      { name: "body", label: "Texto", type: "textarea" },
      { name: "image_url", label: "Imagem", type: "image" },
      { name: "cta_label", label: "Texto do botão", type: "text" },
      { name: "coupon_code", label: "Cupom exibido", type: "text" },
      { name: "starts_at", label: "Início", type: "datetime", inList: true },
      { name: "ends_at", label: "Fim", type: "datetime" },
      published,
    ],
  },
  {
    slug: "cupons",
    table: "coupons",
    title: "Cupons",
    singular: "cupom",
    description: "Códigos validados nos formulários de campanha. A lista nunca é exposta no site.",
    orderBy: { column: "code", ascending: true },
    fields: [
      { name: "code", label: "Código", type: "text", required: true, inList: true },
      { name: "description", label: "Descrição interna", type: "text", inList: true },
      { name: "valid_until", label: "Válido até", type: "date" },
      { name: "active", label: "Ativo", type: "boolean", inList: true },
    ],
  },
  {
    slug: "blog",
    table: "posts",
    title: "Blog",
    singular: "post",
    description: "Texto simples: linha em branco separa parágrafos, “## ” cria subtítulo e “- ” cria lista.",
    orderBy: { column: "published_at", ascending: false },
    fields: [
      { name: "title", label: "Título", type: "text", required: true, inList: true },
      slug,
      { name: "excerpt", label: "Resumo", type: "textarea" },
      { name: "body", label: "Conteúdo", type: "textarea" },
      { name: "cover_url", label: "Imagem de capa", type: "image" },
      { name: "published_at", label: "Data de publicação", type: "datetime", required: true, inList: true },
      published,
    ],
  },
  {
    slug: "eventos",
    table: "events",
    title: "Eventos",
    singular: "evento",
    description: "Calendário em /eventos.",
    orderBy: { column: "starts_at", ascending: true },
    fields: [
      { name: "title", label: "Título", type: "text", required: true, inList: true },
      { name: "description", label: "Descrição", type: "textarea" },
      { name: "starts_at", label: "Início", type: "datetime", required: true, inList: true },
      { name: "ends_at", label: "Fim", type: "datetime" },
      { name: "location", label: "Local", type: "text" },
      published,
    ],
  },
  {
    slug: "avisos",
    table: "announcements",
    title: "Avisos do topo",
    singular: "aviso",
    description: "Faixa vermelha acima do menu, para comunicados e notificações.",
    orderBy: { column: "starts_at", ascending: false },
    fields: [
      { name: "message", label: "Mensagem", type: "text", required: true, inList: true },
      { name: "link_url", label: "Link (opcional)", type: "text" },
      { name: "link_label", label: "Texto do link", type: "text" },
      { name: "starts_at", label: "Início", type: "datetime", inList: true },
      { name: "ends_at", label: "Fim", type: "datetime" },
      published,
    ],
  },
];

export const resourceBySlug = (slug: string) => RESOURCES.find((r) => r.slug === slug);
