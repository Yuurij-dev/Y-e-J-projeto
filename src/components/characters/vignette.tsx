import { CharacterScene, type SceneName } from "./scenes";

/** Cena decorativa de Yuri e Júlia no cabeçalho de um capítulo. Some em telas pequenas. */
export function ChapterVignette({ scene }: { scene: SceneName }) {
  return (
    <div aria-hidden className="hidden w-44 shrink-0 md:block lg:w-52">
      <CharacterScene scene={scene} className="w-full" />
    </div>
  );
}
