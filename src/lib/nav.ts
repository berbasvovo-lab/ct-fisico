export interface NavItem {
  href: string;
  label: string;
}

/** Menu principal. "Professores" só aparece quando há professores publicados. */
export function buildNav(teachersCount: number): NavItem[] {
  return [
    { href: "/#inicio", label: "Início" },
    { href: "/#sobre", label: "Nossa academia" },
    { href: "/#modalidades", label: "Modalidades" },
    { href: "/#planos", label: "Planos" },
    ...(teachersCount ? [{ href: "/#professores", label: "Professores" }] : []),
    { href: "/#avaliacoes", label: "Avaliações" },
    { href: "/#localizacao", label: "Localização" },
    { href: "/#contato", label: "Contato" },
  ];
}
