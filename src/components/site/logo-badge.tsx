import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Selo oficial da CT Físico redesenhado em vetor a partir da foto de perfil
 * do Instagram @ct.fisico (150 px): círculo preto com "CENTRO DE TREINAMENTO"
 * em arco, miolo branco com "CT" vermelho, "F" preto e "FISICO".
 * Assim que a academia enviar o arquivo original, ele pode substituir este
 * desenho pelo painel (Textos → Logo oficial).
 */
export const BRAND_RED = "#e2231a";
export const BRAND_BLACK = "#000000";

/** Geometria das letras CTF no sistema de coordenadas 600×600 do selo. */
export function CtfLetters() {
  return (
    <g>
      {/* C */}
      <path
        fill={BRAND_RED}
        fillRule="evenodd"
        d="M183 222a72 73 0 1 0 0 146a72 73 0 1 0 0-146ZM183 258a31 37 0 1 1 0 74a31 37 0 1 1 0-74Z"
      />
      <rect x="208" y="279" width="56" height="32" fill="#fff" />
      {/* T */}
      <rect x="240" y="222" width="128" height="40" fill={BRAND_RED} />
      <rect x="282" y="222" width="48" height="146" fill={BRAND_RED} />
      {/* F */}
      <rect x="372" y="222" width="46" height="146" fill={BRAND_BLACK} />
      <rect x="372" y="222" width="96" height="40" fill={BRAND_BLACK} />
      <rect x="372" y="284" width="84" height="35" fill={BRAND_BLACK} />
    </g>
  );
}

/**
 * Versão simplificada do selo (sem os textos em arco), para ícones e imagens
 * geradas no servidor (next/og não carrega fontes dentro de SVG).
 * `ring` controla a espessura do anel preto (selo original: 74).
 */
export function LogoMarkSvg({ size, ring = 40 }: { size: number; ring?: number }) {
  const scale = (300 - ring) / 226;
  const t = 300 - 300 * scale;
  // CTF ocupa x 111–468 e y 222–368: centraliza no círculo (sem o "FISICO")
  const dx = 300 - 289.5;
  const dy = 300 - 295;
  return (
    <svg width={size} height={size} viewBox="0 0 600 600">
      <circle cx="300" cy="300" r="300" fill={BRAND_BLACK} />
      <circle cx="300" cy="300" r={300 - ring} fill="#fff" />
      <g transform={`translate(${t + dx * scale} ${t + dy * scale}) scale(${scale})`}>{CtfLetters()}</g>
    </svg>
  );
}

export function LogoBadge({ className, title = "CT Físico – Centro de Treinamento" }: { className?: string; title?: string | null }) {
  const id = useId().replace(/:/g, "");
  const arc = `ctf-arc-${id}`;
  return (
    <svg
      viewBox="0 0 600 600"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title ?? undefined}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        {/* arco de 8h a 4h passando pelo topo, raio da linha de base 240 */}
        <path id={arc} d="M68.2 362.1A240 240 0 1 1 531.8 362.1" />
      </defs>
      <circle cx="300" cy="300" r="300" fill={BRAND_BLACK} />
      <circle cx="300" cy="300" r="226" fill="#fff" />
      <text
        fill="#fff"
        fontSize="54"
        style={{ fontFamily: "var(--font-brand), 'Arial Black', sans-serif" }}
      >
        <textPath href={`#${arc}`} startOffset="50%" textAnchor="middle" textLength="800" lengthAdjust="spacing">
          CENTRO DE TREINAMENTO
        </textPath>
      </text>
      <CtfLetters />
      <text
        x="300"
        y="452"
        fill={BRAND_BLACK}
        fontSize="58"
        textAnchor="middle"
        textLength="262"
        lengthAdjust="spacingAndGlyphs"
        style={{ fontFamily: "var(--font-brand), 'Arial Black', sans-serif" }}
      >
        FISICO
      </text>
    </svg>
  );
}
