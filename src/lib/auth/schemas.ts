import { z } from "zod";
import { todayIn } from "@/lib/dates";

const email = z.string().trim().pipe(z.email("Informe um e-mail válido."));
const newPassword = z
  .string()
  .min(8, "Use pelo menos 8 caracteres.")
  .max(72, "Use no máximo 72 caracteres.");
const displayName = z.string().trim().min(1, "Informe seu nome.").max(60, "Use no máximo 60 caracteres.");

export const signInSchema = z.object({ email, password: z.string().min(1, "Informe sua senha.") });
export const signUpSchema = z.object({ email, password: newPassword });
export const recoverSchema = z.object({ email });
export const newPasswordSchema = z
  .object({ password: newPassword, confirmation: z.string() })
  .refine((v) => v.password === v.confirmation, {
    path: ["confirmation"],
    message: "As senhas não são iguais.",
  });
export const nameSchema = z.object({ displayName });

const optionalDate = z.union([z.literal(""), z.iso.date("Data inválida.")]);
const notInFuture = (v: string) => v === "" || v <= todayIn();

export const profileSchema = z.object({
  displayName,
  birthday: optionalDate.refine(notInFuture, "O aniversário não pode estar no futuro."),
});
export const coupleSchema = z.object({
  name: z.string().trim().min(1, "Dê um nome ao livro.").max(80, "Use no máximo 80 caracteres."),
  relationshipStartedOn: optionalDate.refine(notInFuture, "Essa data ainda não chegou."),
});
