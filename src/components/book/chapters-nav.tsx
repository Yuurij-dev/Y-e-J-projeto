import { countReadyCapsules } from "@/lib/capsules/queries";
import { countUnread } from "@/lib/letters/queries";
import { MobileContents } from "./mobile-contents";
import { TableOfContents } from "./table-of-contents";

/** O sumário com indicadores: cartas novas e cápsulas prontas para abrir aparecem em "Nossas cartas". */
export async function ChaptersNav({ mobile = false }: { mobile?: boolean }) {
  let news = 0;
  try {
    const [unread, ready] = await Promise.all([countUnread(), countReadyCapsules()]);
    news = unread + ready;
  } catch {
    news = 0;
  }
  const badges = { "/cartas": news };
  return mobile ? <MobileContents badges={badges} /> : <TableOfContents badges={badges} />;
}
