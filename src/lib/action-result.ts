export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; message: string };

export const INVALID: ActionResult<never> = { ok: false, message: "Confira os campos e tente de novo." };

/** Só repassa ao leitor as mensagens escritas por nós nas funções do banco. */
export function databaseMessage(error: { code?: string; message: string }): string {
  if (error.code === "P0001" || error.code === "22023") return error.message;
  console.error("[banco]", error.code, error.message);
  return "Não foi possível salvar agora. Tente de novo em instantes.";
}

export function authMessage(error: { code?: string; message: string }): string {
  switch (error.code) {
    case "invalid_credentials":
      return "E-mail ou senha não conferem.";
    case "email_not_confirmed":
      return "Confirme seu e-mail pelo link que enviamos antes de entrar.";
    case "same_password":
      return "A nova senha precisa ser diferente da atual.";
    case "weak_password":
      return "Essa senha é fácil de adivinhar. Escolha outra.";
    case "signup_disabled":
      return "Novas contas estão fechadas neste livro.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Muitas tentativas seguidas. Espere alguns minutos.";
    case "reauthentication_needed":
      return "Por segurança, use “Esqueci minha senha” para trocar a senha.";
    default:
      console.error("[auth]", error.code, error.message);
      return "Não foi possível concluir agora. Tente de novo em instantes.";
  }
}
