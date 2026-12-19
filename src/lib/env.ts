function required(name: string, value: string | undefined) {
  if (!value) throw new Error(`Variável de ambiente ausente: ${name}. Veja .env.example.`);
  return value;
}

// O Next só substitui NEXT_PUBLIC_* quando o nome aparece por extenso.
export const env = {
  get supabaseUrl() {
    return required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
  },
  get supabaseKey() {
    return required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  },
  /** Só no servidor, nunca com o prefixo NEXT_PUBLIC_: ignora a RLS. Usada apenas para apagar arquivos de cápsulas seladas. */
  get secretKey() {
    return process.env.SUPABASE_SECRET_KEY || null;
  },
  /** Fixo por configuração: nunca deduzido do cabeçalho Host, que é forjável. */
  get siteUrl() {
    return required("NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL).replace(/\/+$/, "");
  },
};
