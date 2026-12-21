import { readFileSync } from "fs";
import { join } from "path";
import { ImageResponse } from "next/og";

// Généré dynamiquement via next/og (même mécanisme que opengraph-image.tsx,
// confirmé fonctionnel en production) plutôt qu'un fichier statique
// app/icon.png — celui-ci renvoyait un 404 sur ce déploiement Vercel
// (monorepo, Root Directory = website) malgré un build local correct.
//
// 96×96 (et non 512×512comme avant) : un onglet de navigateur n'affiche
// jamais la favicon au-delà de ~32-48px, même en haute densité ; 96px
// reste très confortable pour ça tout en divisant le poids par ~7
// (211 Ko -> ~30 Ko mesuré).
export const size = { width: 96, height: 96 };
export const contentType = "image/png";

export default function Icon() {
  const logoBuffer = readFileSync(
    join(process.cwd(), "public", "favicon-512.png")
  );
  const logoSrc = `data:image/png;base64,${logoBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
      <img src={logoSrc} width={size.width} height={size.height} />
    ),
    { ...size }
  );
}
