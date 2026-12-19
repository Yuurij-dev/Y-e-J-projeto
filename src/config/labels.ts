/** Valores gravados no banco e como aparecem no livro. */
export const memoryCategories = {
  first_moments: "Primeiros momentos", dates: "Encontros", trips: "Viagens", celebrations: "Comemorações",
  funny: "Momentos engraçados", achievements: "Conquistas", everyday: "Cotidiano", other: "Outros",
} as const;
export type MemoryCategory = keyof typeof memoryCategories;

export const dreamCategories = {
  travel: "Viagens", food: "Gastronomia", romance: "Romance", adventure: "Aventuras",
  fun: "Diversão", experiences: "Experiências", other: "Outros",
} as const;
export type DreamCategory = keyof typeof dreamCategories;

export const dreamStatuses = { wish: "Queremos fazer", planning: "Planejando", done: "Realizado" } as const;
export type DreamStatus = keyof typeof dreamStatuses;

export const dreamPriorities = { 1: "Um dia", 2: "Em breve", 3: "O quanto antes" } as const;

export const goalCategories = {
  financial: "Financeiras", travel: "Viagens", relationship: "Relacionamento",
  personal: "Pessoais", projects: "Projetos", other: "Outras",
} as const;
export type GoalCategory = keyof typeof goalCategories;

export const goalStatuses = { in_progress: "Em andamento", paused: "Em pausa", completed: "Concluída" } as const;
export type GoalStatus = keyof typeof goalStatuses;

export const eventCategories = {
  relationship_anniversary: "Aniversário de namoro", birthday: "Aniversário", trip: "Viagem",
  celebration: "Comemoração", event: "Compromisso", important: "Data importante",
} as const;
export type EventCategory = keyof typeof eventCategories;

export const placeCategories = {
  restaurant: "Restaurantes", travel: "Viagens", nature: "Natureza", culture: "Cultura",
  nightlife: "Noite", home: "Nosso canto", other: "Outros",
} as const;
export type PlaceCategory = keyof typeof placeCategories;

export const dateCategories = {
  home: "Em casa", outdoor: "Ao ar livre", romantic: "Românticos", budget: "Econômicos",
  food: "Gastronomia", adventure: "Aventura", movies_games: "Filmes e jogos", surprise: "Surpresa",
} as const;
export type DateCategory = keyof typeof dateCategories;
export const dateBudgets = { free: "De graça", low: "Barato", medium: "Médio", high: "Especial" } as const;
export type DateBudget = keyof typeof dateBudgets;
export const dateSettings = { home: "Em casa", outdoor: "Ao ar livre", out: "Na rua" } as const;
export type DateSetting = keyof typeof dateSettings;
export const dateDurations = { short: "Rápido", medium: "Uma tarde ou noite", long: "O dia todo" } as const;
export type DateDuration = keyof typeof dateDurations;

export const keysOf = <T extends object>(labels: T) => Object.keys(labels) as [keyof T & string, ...(keyof T & string)[]];
export const isKey = <T extends object>(labels: T, value: unknown): value is keyof T & string =>
  typeof value === "string" && Object.hasOwn(labels, value);
