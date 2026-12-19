import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Lora, Pinyon_Script } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { book } from "@/config/book";
import "./globals.css";

const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"] });
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant", subsets: ["latin"], weight: ["500"], style: ["normal", "italic"],
});
const lora = Lora({ variable: "--font-lora", subsets: ["latin"] });
const pinyon = Pinyon_Script({ variable: "--font-pinyon", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: { default: book.title, template: `%s | ${book.title}` },
  description: book.motto,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#241019" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${cinzel.variable} ${cormorant.variable} ${lora.variable} ${pinyon.variable} antialiased`}>
      <body className="min-h-dvh">
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
