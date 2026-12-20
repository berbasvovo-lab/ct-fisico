"use client";

import Image, { type ImageLoader, type ImageProps } from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

/** Qualidade padrão das fotos (precisa estar em `images.qualities` no next.config). */
const QUALITY = 85;

const supabaseHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : "";
  } catch {
    return "";
  }
})();

function hostOf(src: ImageProps["src"]) {
  if (typeof src !== "string" || src.startsWith("/")) return null;
  try {
    return new URL(src).hostname;
  } catch {
    return "";
  }
}

/**
 * Fotos do Unsplash: o próprio CDN deles redimensiona a partir do original
 * (4–6 mil px) no tamanho exato pedido pelo navegador. Evita baixar uma
 * versão já reduzida e comprimir duas vezes, o que deixava as fotos borradas.
 */
const unsplashLoader: ImageLoader = ({ src, width, quality }) => {
  const url = new URL(src);
  for (const k of ["w", "h", "q", "fit", "crop", "auto", "fm", "dpr"]) url.searchParams.delete(k);
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "max");
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? QUALITY));
  return url.toString();
};

/**
 * Com `fill` + `object-cover`, a foto é cortada para cobrir a caixa: numa
 * caixa mais alta que a proporção da foto, a largura necessária é
 * altura × proporção, maior que a largura da caixa. O `sizes` estático só
 * considera a largura, então a foto vinha pequena e era esticada (pixelada).
 * Aqui medimos a caixa e corrigimos o `sizes` para a largura real necessária.
 */
function useCoverSizes(enabled: boolean, initial: string | undefined) {
  const [sizes, setSizes] = useState(initial);
  const ref = useRef<HTMLImageElement | null>(null);

  const measure = useCallback(() => {
    const img = ref.current;
    if (!img || !img.naturalWidth || getComputedStyle(img).objectFit !== "cover") return;
    const box = img.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    const need = Math.ceil(Math.max(box.width, box.height * ratio) / 50) * 50; // arredonda p/ evitar trocas pequenas
    setSizes((prev) => {
      const prevPx = prev?.endsWith("px") ? Number.parseInt(prev, 10) : 0;
      return need > prevPx ? `${need}px` : prev; // só aumenta, nunca baixa de novo
    });
  }, []);

  useEffect(() => {
    if (!enabled || !ref.current) return;
    const img = ref.current;
    const ro = new ResizeObserver(measure);
    ro.observe(img);
    img.addEventListener("load", measure);
    measure();
    return () => {
      ro.disconnect();
      img.removeEventListener("load", measure);
    };
  }, [enabled, measure]);

  return { ref, sizes: enabled ? sizes : initial };
}

export function Img({ alt, quality = QUALITY, sizes: sizesProp, ...props }: ImageProps) {
  const host = hostOf(props.src);
  const { ref, sizes } = useCoverSizes(Boolean(props.fill), sizesProp);
  const common = { alt, quality, sizes, ref, ...props };

  if (host === "images.unsplash.com") {
    return <Image {...common} alt={alt} loader={unsplashLoader} />;
  }
  // Arquivos locais (public/academia) e do Supabase Storage passam pelo otimizador do Next (AVIF/WebP).
  const optimizable = host === null || (supabaseHost !== "" && host === supabaseHost);
  return <Image {...common} alt={alt} unoptimized={props.unoptimized ?? !optimizable} />;
}
