import { notFound } from "next/navigation";
import { getMaterial } from "@/lib/materials";
import Playground from "@/components/Playground";

export default function PlaygroundPage({
  params,
}: {
  params: { materialId: string };
}) {
  const material = getMaterial(params.materialId);
  if (!material) notFound();

  return <Playground material={material} />;
}
