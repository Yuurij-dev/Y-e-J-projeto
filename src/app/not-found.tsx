import { Spread } from "@/components/book/spread";
import { MapCompass } from "@/components/ornaments";
import { ButtonLink } from "@/components/ui/button-link";

export default function NotFound() {
  return (
    <Spread illustration={<MapCompass />} title="Esta página não existe" intro={<p>O endereço pode estar errado ou a página foi removida.</p>}>
      <div><ButtonLink href="/cantinho" size="lg">Ir para nosso cantinho</ButtonLink></div>
    </Spread>
  );
}
