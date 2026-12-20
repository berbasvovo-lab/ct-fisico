/**
 * ============================================================================
 *  CONFIGURAÇÃO DA ACADEMIA: arquivo único de dados do site
 * ============================================================================
 *  Para adaptar o site a outra academia, altere só este arquivo e as imagens
 *  da pasta `public/academia/`. Nenhum componente tem dados fixos.
 *
 *  Regra: `published: true` só para informação verificada em fonte oficial.
 *  O que falta confirmar fica com `published: false` (não aparece no site) e
 *  listado em PENDENCIAS.md.
 *
 *  Fontes consultadas em 19/12/2026:
 *  - Google Maps: "Oficial Fit - Centro de Treinamento Personalizado"
 *    (endereço, telefone, horários, coordenadas, nota)
 *  - Wellhub: "Academia Oficial Fit" (horários, comodidades, nota)
 *  - Modalidades (Funcional e Kickboxing): informadas pelo responsável do projeto
 *  - Instagram @oficialfit.marilia e Facebook /oficialfitsp (logotipo e cores)
 *  - Página oficial de vendas, na Next Fit (planos e preços) e agenda online
 *    oficial (aula experimental), ambas no link da bio do Instagram
 */
import type {
  EventItem, Faq, GalleryItem, Modality, Plan, Post, Review, SpecialHours, Teacher, Weekday,
} from "@/lib/content/types";

/** Períodos de funcionamento de um dia. Lista vazia = fechado. Até 2 por dia. */
type Periodo = { abre: string; fecha: string };

const manhaETarde: Periodo[] = [
  { abre: "06:00", fecha: "10:00" },
  { abre: "16:00", fecha: "21:00" },
];

/** Imagens do site (pasta public/academia). Dimensões livres: o Next gera AVIF/WebP no tamanho certo. */
const imagens = {
  hero: { src: "/academia/hero.webp", alt: "Atleta em pé diante de um fundo escuro" },
  sobre: { src: "/academia/sobre.webp", alt: "Sala de treino com racks e iluminação verde" },
  funcional: { src: "/academia/funcional.webp", alt: "Homem treinando com cordas navais diante de um espelho" },
  kickboxing: { src: "/academia/kickboxing.webp", alt: "Dois lutadores treinando, um deles acertando um chute alto" },
  halteres: { src: "/academia/galeria-halteres.webp", alt: "Fileira de halteres em um suporte" },
  barras: { src: "/academia/galeria-barras.webp", alt: "Barras e halteres em preto e branco" },
  rack: { src: "/academia/galeria-rack.webp", alt: "Rack de agachamento com barra e anilhas" },
  treino: { src: "/academia/galeria-treino.webp", alt: "Duas pessoas treinando com halteres no banco inclinado" },
};

export const academia = {
  /**
   * true = demonstração comercial: o site pede aos buscadores para não indexar
   * (noindex) e o rodapé avisa que não é o site oficial.
   * Mude para false só quando a academia aprovar a publicação.
   */
  demonstracao: true,

  // --- Identificação ---------------------------------------------------------
  nome: "Academia Oficial Fit",
  nomeCurto: "Oficial Fit",
  /** Linha abaixo do logotipo (a mesma da fachada e do perfil no Instagram). */
  assinatura: "Centro de Treinamento Personalizado",
  /** Outros nomes públicos, para os dados estruturados (Schema.org). */
  outrosNomes: ["Oficial Fit", "Oficial Fit - Centro de Treinamento Personalizado"],
  segmento: "Academia de treinamento funcional e kickboxing",
  /** Usado em nomes de arquivo exportados pelo painel. */
  identificador: "oficial-fit",

  /**
   * Logotipo real da academia, vetorizado a partir da imagem pública de 300 px.
   * Troque pelos arquivos originais quando a academia enviar.
   */
  logo: {
    claro: "/academia/logo-claro.svg", // para fundo escuro
    escuro: "/academia/logo-escuro.svg", // para fundo claro
    icone: "/academia/icone.svg", // favicon e ícone do aplicativo
    largura: 2740,
    altura: 500,
  },

  /**
   * Paleta da marca: preto e branco com verde vivo (anel do perfil no
   * Instagram/Facebook, botões da página de links e fachada).
   */
  cores: {
    fundo: "#090909",
    superficie: "#171717",
    superficieClara: "#262626",
    textoSuave: "#b5b5b5",
    /** Destaques: palavras, linhas, ícones, anel da abertura. */
    destaque: "#3df224",
    /** Botões e faixas (o texto por cima usa `sobreDestaque`). */
    destaqueForte: "#2fd81a",
    sobreDestaque: "#090909",
    /** Áreas grandes com texto branco por cima. */
    destaqueEscuro: "#0a5a16",
  },

  // --- Contato e localização -------------------------------------------------
  endereco: {
    rua: "Rua João Bernardo Filho, 31",
    bairro: "Jardim Nazareth",
    cidade: "Marília",
    uf: "SP",
    cep: "17512-759",
    pais: "BR",
  },
  coordenadas: { lat: -22.1531828, lng: -49.9512708 },
  plusCode: "R2WX+PF Marília - SP",
  fusoHorario: "America/Sao_Paulo",
  telefone: { exibicao: "(14) 99754-9577", e164: "+5514997549577" },
  whatsapp: "5514997549577",

  redes: {
    instagram: { url: "https://www.instagram.com/oficialfit.marilia/", usuario: "@oficialfit.marilia" },
    facebook: { url: "https://www.facebook.com/oficialfitsp/" },
  },

  links: {
    googleMaps: "https://www.google.com/maps/search/?api=1&query=Academia+Oficial+Fit+Marilia+SP",
    /** Texto buscado pelo mapa incorporado (nome da ficha + endereço). */
    buscaMapa: "Oficial Fit - Centro de Treinamento Personalizado, R. João Bernardo Filho, 31, Marília - SP, 17512-759",
    /** Página de vendas oficial da academia. "" = não mostra o botão. */
    contratarOnline: "https://venda.nextfit.com.br/oficialfit",
    /** Agenda online oficial da aula experimental. "" = não mostra o botão. */
    agendaExperimental: "https://agendamento.nextfit.com.br/7d849b2b-2cac-4301-9178-ac8660259ac9",
  },

  // --- Horários (0 = domingo … 6 = sábado) -----------------------------------
  horarios: {
    0: [],
    1: manhaETarde,
    2: manhaETarde,
    3: manhaETarde,
    4: manhaETarde,
    5: manhaETarde,
    6: [{ abre: "08:00", fecha: "11:00" }],
  } as Record<Weekday, Periodo[]>,
  /** Feriados e datas especiais: { id, date: "2027-01-01", opens, closes, closed, note, published }. */
  horariosEspeciais: [] as SpecialHours[],

  // --- Avaliações --------------------------------------------------------------
  avaliacoes: {
    google: {
      nota: 4.9,
      total: 27,
      consultadoEm: "2026-12-19",
      /** Identificador da ficha no Google Maps. */
      cid: "14391860021112980733",
    },
    /** Use null se a academia não estiver na plataforma. */
    wellhub: { nota: 4.71, total: 21, consultadoEm: "2026-12-19" } as { nota: number; total: number; consultadoEm: string } | null,
    /** Só comentários reais e autorizados pelo autor. */
    depoimentos: [] as Review[],
  },

  // --- Convênios ---------------------------------------------------------------
  convenios: {
    /** true = aceita, false = não aceita, null = não confirmado (não aparece). */
    wellhub: true as boolean | null,
    totalpass: null as boolean | null,
    wellhubUrl: "https://wellhub.com/pt-br/search/partners/academia-oficial-fit-0bec4b21-73fb-4007-917c-2391058f67d6/",
    wellhubTitulo: "Treine com o Wellhub",
    wellhubTexto:
      "A Oficial Fit é parceira do Wellhub (antigo Gympass). Se a sua empresa oferece o benefício, você pode treinar aqui a partir do plano Basic.",
    wellhubItens: [
      "Confirme com a recepção as modalidades incluídas",
      "A assinatura é feita no Wellhub, pela sua empresa",
    ],
  },

  // --- Modalidades ---------------------------------------------------------------
  modalidadesIntro: "Treinamento funcional e kickboxing, para quem está começando e para quem já tem experiência. Toque em uma modalidade para ver os detalhes.",
  modalidades: [
    {
      id: "funcional",
      slug: "funcional",
      name: "Funcional",
      summary: "Exercícios com movimentos do dia a dia, que trabalham o corpo todo.",
      description:
        "O treinamento funcional usa movimentos naturais, como agachar, empurrar, puxar e saltar, para trabalhar força, equilíbrio, coordenação e fôlego no mesmo treino. Os exercícios podem ser adaptados ao nível de cada pessoa, por isso serve tanto para quem nunca treinou quanto para quem já tem uma rotina.",
      benefits: ["Força e resistência", "Equilíbrio e coordenação", "Condicionamento físico", "Mais disposição no dia a dia"],
      audience: "Iniciantes e praticantes de todos os níveis.",
      schedule: [],
      scheduleNote: "Consulte os dias e horários pelo WhatsApp.",
      imageUrl: imagens.funcional.src,
      imageAlt: imagens.funcional.alt,
      sort: 1,
      published: true,
    },
    {
      id: "kickboxing",
      slug: "kickboxing",
      name: "Kickboxing",
      summary: "Luta em pé, com socos e chutes, que também melhora o condicionamento.",
      description:
        "O kickboxing combina técnicas de soco e de chute. O treino costuma alternar aquecimento, técnica e exercícios de condicionamento, e desenvolve agilidade, coordenação e resistência. Pode ser praticado como esporte, como defesa pessoal ou só para cuidar do corpo.",
      benefits: ["Condicionamento cardiorrespiratório", "Agilidade e coordenação", "Noções de defesa pessoal", "Disciplina e foco"],
      audience: "Quem quer aprender uma luta ou fugir do treino tradicional.",
      schedule: [],
      scheduleNote: "Consulte os dias e horários pelo WhatsApp.",
      imageUrl: imagens.kickboxing.src,
      imageAlt: imagens.kickboxing.alt,
      sort: 2,
      published: true,
    },
  ] as Modality[],

  // --- Planos ----------------------------------------------------------------------
  /**
   * Valores da página oficial de vendas da academia (Next Fit), em 19/12/2026.
   * Sem planos publicados, a seção vira consulta de valores pelo WhatsApp.
   */
  planosObservacao: "Valores da página oficial de vendas da academia, consultados em 19/12/2026. Podem mudar: confirme o preço e as modalidades incluídas antes de se matricular.",
  planos: [
    {
      id: "mensal",
      slug: "fit-mensal",
      name: "Fit Mensal",
      priceCents: 12990,
      priceSuffix: "/mês",
      durationLabel: "1 mês",
      benefits: [], // falta confirmar quais modalidades o plano inclui
      paymentMethods: "À vista",
      conditions: "Taxa de adesão de R$ 50,00.",
      highlight: false,
      sort: 1,
      published: true,
    },
    {
      id: "semestral",
      slug: "fit-recorrente-semestral",
      name: "Fit Recorrente Semestral",
      priceCents: 9990,
      priceSuffix: "/mês",
      durationLabel: "6 meses",
      benefits: [], // falta confirmar quais modalidades o plano inclui
      paymentMethods: "Em até 6x, no total de R$ 599,40",
      conditions: "Taxa de adesão de R$ 50,00.",
      highlight: true,
      sort: 2,
      published: true,
    },
    // Anual: só apareceu na promoção de novembro/2026. Falta a academia confirmar.
    { id: "anual", slug: "anual", name: "Anual", priceCents: null, priceSuffix: "/mês", durationLabel: "12 meses", benefits: [], paymentMethods: "", conditions: "", highlight: false, sort: 3, published: false },
  ] as Plan[],

  // --- Equipe ------------------------------------------------------------------------
  /** A seção "Professores" só aparece quando houver alguém publicado. */
  professores: [] as Teacher[],

  // --- Comodidades (ícones disponíveis em components/site/amenity-icon.tsx) ------------
  comodidades: [
    { label: "Espaço para musculação", icon: "halter", published: false },
    { label: "Armários", icon: "armario", published: true },
    { label: "Chuveiros", icon: "chuveiro", published: true },
    { label: "Itens de higiene pessoal", icon: "higiene", published: true },
    { label: "Wi-Fi", icon: "wifi", published: true },
    { label: "Estacionamento", icon: "estacionamento", published: false },
    { label: "Entrada acessível", icon: "acessibilidade", published: false },
  ],

  // --- Imagens -------------------------------------------------------------------------
  imagens,
  /** true = fotos de banco de imagens; o site identifica como ilustrativas. */
  imagensIlustrativas: true,
  imagensAviso: "Imagem ilustrativa, usada como demonstração.",
  galeria: [
    { id: "g1", category: "equipamentos", type: "image", url: imagens.halteres.src, posterUrl: "", alt: imagens.halteres.alt, illustrative: true, sort: 1, published: true },
    { id: "g2", category: "equipamentos", type: "image", url: imagens.barras.src, posterUrl: "", alt: imagens.barras.alt, illustrative: true, sort: 2, published: true },
    { id: "g3", category: "equipamentos", type: "image", url: imagens.rack.src, posterUrl: "", alt: imagens.rack.alt, illustrative: true, sort: 3, published: true },
    { id: "g4", category: "equipamentos", type: "image", url: imagens.treino.src, posterUrl: "", alt: imagens.treino.alt, illustrative: true, sort: 4, published: true },
  ] as GalleryItem[],

  // --- Textos ---------------------------------------------------------------------------
  textos: {
    heroTitulo: "Seu treino começa aqui.",
    heroSubtitulo:
      "Conheça a Oficial Fit, sua academia no Jardim Nazareth, em Marília. Um espaço para treinar, evoluir e construir uma rotina mais ativa.",
    heroBotaoConhecer: "Quero conhecer a Oficial Fit",
    heroBotaoPlanos: "Conhecer planos",
    heroBotaoWhatsapp: "Falar pelo WhatsApp",
    sobreTitulo: "Uma academia no Jardim Nazareth",
    sobreParagrafos: [
      "A Oficial Fit é uma academia localizada no Jardim Nazareth, em Marília-SP, dedicada ao treinamento funcional e ao kickboxing.",
      "Nosso espaço recebe pessoas em diferentes etapas da sua jornada de treinamento, desde quem está começando até quem já possui experiência.",
    ],
    sobreDestaques: [
      { title: "Dois turnos por dia", text: "De segunda a sexta, das 06h às 10h e das 16h às 21h. Sábado, das 08h às 11h.", published: true },
      { title: "Treinamento personalizado", text: "A Oficial Fit trabalha como centro de treinamento personalizado.", published: true },
      { title: "Nota 4,9 no Google", text: "27 avaliações na ficha do Google Maps.", published: true },
      { title: "Parceira do Wellhub", text: "Nota 4,71 com 21 avaliações na plataforma.", published: true },
      { title: "Avaliação física com bioimpedância", text: "Citada em promoção de novembro/2026. Confirmar em quais planos está incluída.", published: false },
      { title: "Nossa história", text: "Texto a confirmar com a academia.", published: false },
    ],
    rodape: "Funcional e kickboxing no Jardim Nazareth, em Marília – SP.",
    instagramTitulo: "Treinos, dicas e avisos no Instagram",
    instagramTexto: "Acompanhe a rotina da academia e as novidades.",
    ogLinha1: "SEU TREINO",
    ogLinha2: "COMEÇA AQUI.",
    referencias: [] as string[],
    estacionamento: "",
    ofereceAulaExperimental: true,
  },

  // --- Perguntas frequentes (Wellhub/TotalPass entram sozinhas, a partir de `convenios`) ---
  perguntas: [
    { id: "f1", question: "Quanto custa a mensalidade?", answer: "O plano Fit Mensal custa R$ 129,90 por mês e o Fit Recorrente Semestral, R$ 99,90 por mês, segundo a página oficial de vendas consultada em 19/12/2026. Os valores podem mudar, então confirme pelo WhatsApp.", sort: 1, published: true },
    { id: "f2", question: "Existe taxa de matrícula?", answer: "A página oficial de vendas informa uma taxa de adesão de R$ 50,00 nos planos Fit Mensal e Fit Recorrente Semestral.", sort: 2, published: true },
    { id: "f3", question: "Posso fazer uma aula experimental?", answer: "Sim. Escolha o dia e o horário na seção “Agende sua aula experimental” ou use a agenda online da academia. O agendamento vale para uma pessoa e uma data. Venha com roupas confortáveis.", sort: 3, published: true },
    { id: "f4", question: "Quais são os horários de funcionamento?", answer: "De segunda a sexta, das 06h às 10h e das 16h às 21h. Aos sábados, das 08h às 11h. Domingo fechado. Em feriados o horário pode mudar.", sort: 4, published: true },
    { id: "f5", question: "A academia tem armários e chuveiros?", answer: "Sim. A ficha da academia no Wellhub informa armários, chuveiros, itens de higiene pessoal e Wi-Fi.", sort: 5, published: true },
    { id: "f6", question: "Quais são as formas de pagamento?", answer: "", sort: 6, published: false },
    { id: "f7", question: "A academia possui estacionamento?", answer: "", sort: 7, published: false },
    { id: "f8", question: "Como funciona o cancelamento?", answer: "", sort: 8, published: false },
    { id: "f9", question: "Quais documentos são necessários para a matrícula?", answer: "", sort: 9, published: false },
    { id: "f10", question: "Existe idade mínima para treinar?", answer: "", sort: 10, published: false },
  ] as Faq[],

  // --- Teste "Qual treino combina com você?" ------------------------------------------------
  /** `pesos`: pontos que cada resposta soma para cada modalidade (pelo slug). */
  quiz: [
    {
      id: "objetivo",
      titulo: "Qual é o seu principal objetivo?",
      opcoes: [
        { id: "rotina", texto: "Criar uma rotina e ter mais disposição", pesos: { funcional: 3 } },
        { id: "forca", texto: "Ganhar força e resistência", pesos: { funcional: 3, kickboxing: 1 } },
        { id: "luta", texto: "Aprender uma luta", pesos: { kickboxing: 5 } },
        { id: "energia", texto: "Gastar energia e aliviar o estresse", pesos: { kickboxing: 3, funcional: 1 } },
      ],
    },
    {
      id: "estilo",
      titulo: "Que tipo de treino prende você?",
      opcoes: [
        { id: "variado", texto: "Exercícios variados, um diferente do outro", pesos: { funcional: 3 } },
        { id: "tecnica", texto: "Aprender técnica e evoluir golpe a golpe", pesos: { kickboxing: 3 } },
        { id: "tanto-faz", texto: "Ainda não sei, quero experimentar", pesos: { funcional: 1, kickboxing: 1 } },
      ],
    },
    {
      id: "foco",
      titulo: "O que você mais quer melhorar?",
      opcoes: [
        { id: "movimento", texto: "Equilíbrio, postura e movimento", pesos: { funcional: 3 } },
        { id: "folego", texto: "Fôlego e condicionamento", pesos: { funcional: 2, kickboxing: 2 } },
        { id: "reflexo", texto: "Agilidade, reflexo e confiança", pesos: { kickboxing: 3 } },
      ],
    },
  ] as { id: string; titulo: string; opcoes: { id: string; texto: string; pesos: Record<string, number> }[] }[],

  // --- Mensagens de WhatsApp -------------------------------------------------------------------
  mensagens: {
    geral: "Olá! Conheci a Academia Oficial Fit pelo site e gostaria de saber mais sobre a academia.",
    planos: "Olá! Gostaria de conhecer os planos e valores das mensalidades da Oficial Fit.",
    matricula: "Olá! Tenho interesse em me matricular na Oficial Fit. Poderiam me passar mais informações?",
    visita: "Olá! Gostaria de conhecer a estrutura da Oficial Fit. Como posso fazer uma visita?",
    aulaExperimental: "Olá! Gostaria de saber se vocês oferecem aula experimental e como funciona.",
    convenio: "Olá! Gostaria de saber como funciona o acesso à Oficial Fit pelo Wellhub.",
  },

  // --- SEO ---------------------------------------------------------------------------------------
  seo: {
    titulo: "Academia Oficial Fit | Funcional e Kickboxing em Marília - SP",
    /** Títulos das páginas internas: "Kickboxing em Marília | Oficial Fit Marília". */
    sufixo: "Oficial Fit Marília",
    descricao:
      "Conheça a Academia Oficial Fit no Jardim Nazareth, em Marília-SP. Confira nossa estrutura, horários, modalidades e entre em contato pelo WhatsApp.",
    palavrasChave: [
      "Academia Oficial Fit", "Oficial Fit Marília", "Academia em Marília", "Academia Jardim Nazareth",
      "Treinamento funcional em Marília", "Kickboxing em Marília", "Academia com Wellhub em Marília", "Academia perto de mim",
    ],
  },

  // --- Conteúdo extra (normalmente cadastrado pelo painel) -------------------------------------------
  blog: [] as Post[],
  eventos: [] as EventItem[],
};
