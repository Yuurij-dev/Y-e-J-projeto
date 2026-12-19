/** As duas únicas contas do livro. Os e-mails ficam só no servidor (lib/auth/accounts.ts). */
export const people = {
  yuri: { name: "Yuri", initial: "Y" },
  julia: { name: "Júlia", initial: "J" },
} as const;
export type Person = keyof typeof people;

export const isPerson = (value: unknown): value is Person => typeof value === "string" && Object.hasOwn(people, value);
