import type { Metadata } from "next";
import { CharacterScene, CoupleCharacters, JuliaCharacter, YuriCharacter, type SceneName } from "@/components/characters";
import { Divider } from "@/components/ornaments";

export const metadata: Metadata = { title: "Modelo dos personagens" };

const scenes: SceneName[] = ["abertura", "caminhar", "abraco", "encostar", "ler", "mapa", "estrelas", "conquista", "foto", "carta", "capsula", "calendario", "roleta"];

export default function PersonagensPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-title text-3xl text-wine sm:text-5xl">Yuri e Júlia</h1>
      <Divider className="my-6" />
      <h2 className="font-title text-xl text-wine">Modelo oficial</h2>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <YuriCharacter className="w-full" />
        <JuliaCharacter className="w-full" />
        <YuriCharacter className="w-full" mood="laugh" pose="wave" flip />
        <JuliaCharacter className="w-full" mood="soft" pose="cheer" />
      </div>
      <CoupleCharacters className="mx-auto mt-6 w-full max-w-md" />
      <h2 className="mt-10 font-title text-xl text-wine">Cenas</h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {scenes.map((s) => (
          <figure key={s}>
            <CharacterScene scene={s} className="w-full" />
            <figcaption className="text-center font-phrase text-lg text-ink">{s}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
