/** Textos de identidade do livro. Nenhum dado pessoal além dos nomes na capa. */
export const book = {
  title: "Nosso Mundinho",
  couple: "Yuri & Júlia",
  initials: ["Y", "J"],
  opening: "Era uma vez... nós.",
  subtitle: "Uma história para sempre",
  writing: "Nossa história ainda está sendo escrita.",
  motto: "Algumas histórias são escritas em livros. A nossa, nós escrevemos juntos.",
} as const;

export type Chapter = { numeral: string; title: string; href?: "/cantinho" | "/historia" | "/sonhos" | "/conquistas" | "/mapa" | "/calendario" | "/encontros" | "/cartas" | "/retrospectiva" };

/** O sumário. Um capítulo sem `href` ainda não foi aberto. */
export const chapters: readonly Chapter[] = [
  { numeral: "I", title: "Nosso cantinho", href: "/cantinho" },
  { numeral: "II", title: "Nossa história", href: "/historia" },
  { numeral: "III", title: "Nossos sonhos", href: "/sonhos" },
  { numeral: "IV", title: "Nossas conquistas", href: "/conquistas" },
  { numeral: "V", title: "Nossas cartas", href: "/cartas" },
  { numeral: "VI", title: "Nosso mapa", href: "/mapa" },
  { numeral: "VII", title: "Nosso calendário", href: "/calendario" },
  { numeral: "VIII", title: "Nossos encontros", href: "/encontros" },
  { numeral: "IX", title: "Nossa retrospectiva", href: "/retrospectiva" },
];
