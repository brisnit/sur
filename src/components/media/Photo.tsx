import Image from "next/image";
import { photo, type PhotoId } from "@/content/media";

type Props = {
  id: PhotoId;
  alt: string;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  position?: string;
  preload?: boolean;
  /** Use fill layout (parent must be positioned). Default true. */
  fill?: boolean;
  quality?: number;
};

/**
 * All photography goes through this component so every image is traceable to
 * the attribution registry (data-photo is used by the credits page and tests).
 */
export function Photo({ id, alt, className = "", imgClassName = "", sizes = "100vw", position, preload, fill = true }: Props) {
  const p = photo(id);
  if (fill) {
    const pos = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className) ? "" : "relative";
    return (
      <div className={`${pos} overflow-hidden bg-surface-2 ${className}`} data-photo={id}>
        <Image
          src={p.src}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          fetchPriority={preload ? "high" : undefined}
          className={`object-cover ${imgClassName}`}
          style={position ? { objectPosition: position } : undefined}
        />
      </div>
    );
  }
  return <Image src={p.src} alt={alt} width={p.width} height={p.height} sizes={sizes} preload={preload} className={imgClassName} data-photo={id} />;
}

export const photoCredit = (id: PhotoId) => {
  const p = photo(id);
  return `${p.author} · ${p.license}`;
};
