import type { SiteContent } from "@/lib/content/types";
import { business } from "@/config/business";

/**
 * Conteúdo padrão do site (usado quando o Supabase não está configurado e
 * como base para o seed do banco).
 *
 * Regra: `published: true` só para informação verificada em fonte pública
 * oficial (Google Maps / Instagram da academia). Todo o resto começa oculto.
 *
 * Fotos: imagens ilustrativas com licença Unsplash (uso comercial gratuito),
 * marcadas como ilustrativas. Substitua por fotos reais da CT Físico.
 */
/**
 * Link do original. O tamanho e a qualidade são definidos no momento da
 * exibição (ver components/site/img.tsx); `w` só vale para quem abrir o link direto.
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=2400&q=85`;

export const defaultContent: SiteContent = {
  source: "defaults",
  rating: {
    value: business.google.rating,
    count: business.google.reviewCount,
    checkedAt: business.google.checkedAt,
    source: "manual",
  },
  texts: {
    heroTitle: "Seu próximo nível começa aqui.",
    heroSubtitle:
      "Conheça a CT Físico em Marília e encontre o espaço ideal para começar ou continuar sua jornada de treinamento.",
    // Unsplash, foto de "sports brand" (licença Unsplash): unsplash.com/photos/uHAhMeC5kh4
    heroImageUrl: u("1559949557-7d0ac3e655f2"),
    heroImageAlt: "Atleta segurando um haltere em um fundo escuro",
    aboutTitle: "Um centro de treinamento no Jardim Morumbi",
    aboutParagraphs: [
      "A CT Físico – Centro de Treinamento fica na Avenida Maria Fernandes Cavalari, em Marília, e reúne musculação e aulas como Fitdance, Funcional, G.A.P e Ritbox no mesmo endereço.",
      "Abrimos cedo, às 5h, de segunda a sexta, para quem treina antes do trabalho, e seguimos até as 22h para quem prefere treinar à noite. Aos sábados, das 9h ao meio-dia.",
    ],
    aboutImageUrl: u("1534258936925-c58bed479fcb"),
    aboutImageAlt: "Duas pessoas treinando com cordas naval em uma academia",
    aboutHighlights: [
      { title: "Horário amplo", text: "De segunda a sexta, das 5h às 22h. Sábado, das 9h às 12h.", published: true },
      { title: "Musculação e aulas", text: "Musculação, Fitdance, Funcional, G.A.P e Ritbox.", published: true },
      { title: "Nota 4,7 no Google", text: "Mais de 240 avaliações de alunos e visitantes.", published: true },
      { title: "Atendimento para iniciantes", text: "Texto a confirmar com a academia.", published: false },
      { title: "Missão e valores", text: "Texto a confirmar com a academia.", published: false },
      { title: "Nossa história", text: "Texto a confirmar com a academia.", published: false },
      { title: "Filosofia de treinamento", text: "Texto a confirmar com a academia.", published: false },
    ],
    amenities: [
      { label: "Estacionamento", published: false },
      { label: "Vestiários", published: false },
      { label: "Chuveiros", published: false },
      { label: "Armários", published: false },
      { label: "Wi-Fi", published: false },
      { label: "Entrada acessível", published: false },
    ],
    locationReferences: [],
    parkingInfo: "",
    trialClassOffered: false,
    acceptsWellhub: null,
    acceptsTotalPass: null,
    logoUrl: "",
  },
  modalities: [
    {
      id: "musculacao",
      slug: "musculacao",
      name: "Musculação",
      summary: "Treino de força com máquinas e pesos livres, no seu ritmo.",
      description:
        "A musculação usa máquinas, barras e halteres para trabalhar a força e a resistência muscular. É a base da maioria dos programas de treino e pode ser ajustada para qualquer nível, do primeiro dia aos treinos avançados.",
      benefits: ["Ganho de força", "Fortalecimento muscular", "Apoio à composição corporal", "Mais disposição no dia a dia"],
      audience: "Iniciantes e praticantes de todos os níveis.",
      schedule: [],
      scheduleNote: "Durante todo o horário de funcionamento.",
      imageUrl: u("1541534741688-6078c6bfb5c5"),
      imageAlt: "Mulher levantando uma barra em um rack de agachamento",
      sort: 1,
      published: true,
    },
    {
      id: "funcional",
      slug: "funcional",
      name: "Funcional",
      summary: "Movimentos do dia a dia com mais força, equilíbrio e fôlego.",
      description:
        "O treinamento funcional trabalha o corpo de forma integrada, com exercícios que imitam movimentos naturais como agachar, empurrar, puxar e girar. Melhora coordenação, equilíbrio e condicionamento.",
      benefits: ["Condicionamento físico", "Coordenação e equilíbrio", "Fortalecimento do core", "Treinos dinâmicos"],
      audience: "Quem quer variar o treino e ganhar condicionamento.",
      schedule: [],
      scheduleNote: "Consulte os horários das turmas pelo WhatsApp.",
      imageUrl: u("1534258936925-c58bed479fcb"),
      imageAlt: "Pessoas treinando com cordas naval",
      sort: 2,
      published: true,
    },
    {
      id: "fitdance",
      slug: "fitdance",
      name: "Fitdance",
      summary: "Aula coletiva de dança com coreografias para gastar energia.",
      description:
        "O Fitdance combina dança e exercício em coreografias de ritmos populares. É uma aula coletiva animada, que trabalha o condicionamento cardiovascular e a coordenação sem parecer treino.",
      benefits: ["Condicionamento cardiovascular", "Coordenação motora", "Gasto calórico", "Aula em grupo"],
      audience: "Quem gosta de música e de treinar em grupo.",
      schedule: [],
      scheduleNote: "Consulte os horários das turmas pelo WhatsApp.",
      imageUrl: u("1604954055722-7f80571fbfc3"),
      imageAlt: "Grupo dançando em uma aula coletiva",
      sort: 3,
      published: true,
    },
    {
      id: "gap",
      slug: "gap",
      name: "G.A.P",
      summary: "Aula focada em glúteos, abdômen e pernas.",
      description:
        "O G.A.P é uma aula localizada para glúteos, abdômen e pernas, com séries de exercícios de fortalecimento e resistência muscular.",
      benefits: ["Fortalecimento de membros inferiores", "Trabalho de abdômen", "Resistência muscular", "Aula guiada"],
      audience: "Quem quer fortalecer pernas, glúteos e abdômen.",
      schedule: [],
      scheduleNote: "Consulte os horários das turmas pelo WhatsApp.",
      imageUrl: u("1571019614242-c5c5dee9f50b"),
      imageAlt: "Instrutora orientando um aluno durante exercício no solo",
      sort: 4,
      published: true,
    },
    {
      id: "ritbox",
      slug: "ritbox",
      name: "Ritbox",
      summary: "Aula ritmada com movimentos inspirados em lutas.",
      description:
        "O Ritbox é uma aula coletiva com sequências de socos e chutes no ritmo da música, inspiradas em artes marciais. Trabalha condicionamento, coordenação e resistência.",
      benefits: ["Condicionamento cardiovascular", "Coordenação", "Resistência", "Alívio do estresse"],
      audience: "Quem gosta de treinos intensos e com música.",
      schedule: [],
      scheduleNote: "Consulte os horários das turmas pelo WhatsApp.",
      imageUrl: u("1524594152303-9fd13543fe6e"),
      imageAlt: "Pessoas se exercitando em uma aula coletiva com espelho",
      sort: 5,
      published: true,
    },
    {
      id: "personal",
      slug: "personal-trainer",
      name: "Personal trainer",
      summary: "Acompanhamento individual com um profissional.",
      description:
        "Treino individual planejado e acompanhado por um profissional de educação física, com foco no seu objetivo. Disponibilidade a confirmar com a academia.",
      benefits: ["Treino individualizado", "Acompanhamento próximo", "Correção de execução", "Foco no seu objetivo"],
      audience: "Quem quer atenção individual.",
      schedule: [],
      scheduleNote: "Consulte disponibilidade.",
      imageUrl: u("1758875569399-99a7d80ace43"),
      imageAlt: "Treinador conversando com aluna sobre o plano de treino",
      sort: 6,
      published: false,
    },
  ],
  plans: [
    { id: "mensal", slug: "mensal", name: "Mensal", priceCents: null, priceSuffix: "/mês", durationLabel: "1 mês", benefits: [], paymentMethods: "", conditions: "", highlight: false, sort: 1, published: false },
    { id: "trimestral", slug: "trimestral", name: "Trimestral", priceCents: null, priceSuffix: "/mês", durationLabel: "3 meses", benefits: [], paymentMethods: "", conditions: "", highlight: false, sort: 2, published: false },
    { id: "semestral", slug: "semestral", name: "Semestral", priceCents: null, priceSuffix: "/mês", durationLabel: "6 meses", benefits: [], paymentMethods: "", conditions: "", highlight: false, sort: 3, published: false },
    { id: "anual", slug: "anual", name: "Anual", priceCents: null, priceSuffix: "/mês", durationLabel: "12 meses", benefits: [], paymentMethods: "", conditions: "", highlight: false, sort: 4, published: false },
  ],
  teachers: [],
  gallery: [
    { id: "g1", category: "musculacao", type: "image", url: u("1637430308606-86576d8fef3c"), posterUrl: "", alt: "Fileira de máquinas de musculação", illustrative: true, sort: 1, published: true },
    { id: "g2", category: "equipamentos", type: "image", url: u("1558611848-73f7eb4001a1"), posterUrl: "", alt: "Barra apoiada em rack com halteres ao fundo", illustrative: true, sort: 2, published: true },
    { id: "g3", category: "cardio", type: "image", url: u("1578763363228-6e8428de69b2"), posterUrl: "", alt: "Esteiras ergométricas enfileiradas", illustrative: true, sort: 3, published: true },
    { id: "g4", category: "funcional", type: "image", url: u("1599058917212-d750089bc07e"), posterUrl: "", alt: "Treino com cordas naval", illustrative: true, sort: 4, published: true },
    { id: "g5", category: "ambiente", type: "image", url: u("1770513649465-2c60c8039806"), posterUrl: "", alt: "Interior de academia com equipamentos", illustrative: true, sort: 5, published: true },
    { id: "g6", category: "equipamentos", type: "image", url: u("1672344048213-76b6e77304bd"), posterUrl: "", alt: "Haltere em fundo escuro", illustrative: true, sort: 6, published: true },
    { id: "g7", category: "musculacao", type: "image", url: u("1741478551868-a17b1644228d"), posterUrl: "", alt: "Levantamento terra com barra", illustrative: true, sort: 7, published: true },
  ],
  faqs: [
    { id: "f1", question: "Quanto custa a mensalidade?", answer: "Os valores são informados diretamente pela recepção. Toque em “Tirar outras dúvidas pelo WhatsApp” para receber a tabela atualizada.", sort: 1, published: true },
    { id: "f2", question: "Existe taxa de matrícula?", answer: "", sort: 2, published: false },
    { id: "f3", question: "Posso fazer uma aula experimental?", answer: "", sort: 3, published: false },
    { id: "f4", question: "Quais são as formas de pagamento?", answer: "", sort: 4, published: false },
    { id: "f5", question: "A academia possui estacionamento?", answer: "", sort: 5, published: false },
    { id: "f6", question: "Existem professores para orientar iniciantes?", answer: "", sort: 6, published: false },
    { id: "f7", question: "Quais são os horários de funcionamento?", answer: "De segunda a sexta, das 5h às 22h. Aos sábados, das 9h às 12h. Domingo fechado. Em feriados o horário pode mudar: os avisos aparecem no topo do site.", sort: 7, published: true },
    { id: "f8", question: "A academia aceita Wellhub?", answer: "", sort: 8, published: false },
    { id: "f9", question: "A academia aceita TotalPass?", answer: "", sort: 9, published: false },
    { id: "f10", question: "Existe plano para estudantes?", answer: "", sort: 10, published: false },
    { id: "f11", question: "Como funciona o cancelamento?", answer: "", sort: 11, published: false },
    { id: "f12", question: "Quais documentos são necessários para matrícula?", answer: "", sort: 12, published: false },
  ],
  reviews: [],
  hours: [
    { weekday: 0, opens: "00:00", closes: "00:00", closed: true },
    { weekday: 1, opens: "05:00", closes: "22:00", closed: false },
    { weekday: 2, opens: "05:00", closes: "22:00", closed: false },
    { weekday: 3, opens: "05:00", closes: "22:00", closed: false },
    { weekday: 4, opens: "05:00", closes: "22:00", closed: false },
    { weekday: 5, opens: "05:00", closes: "22:00", closed: false },
    { weekday: 6, opens: "09:00", closes: "12:00", closed: false },
  ],
  specialHours: [],
  campaigns: [],
  posts: [],
  events: [],
  announcements: [],
};
