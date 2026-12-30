"use client";

import { useState } from "react";

type Props = {
  image?: string | null;
  initials: string;
  alt: string;
};

export default function AvatarImage({ image, initials, alt }: Props) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(image) && failedUrl !== image;

  if (!showImage) {
    return (
      <div className="custom-box avatar-initials" aria-label={alt}>
        {initials}
      </div>
    );
  }

  return (
    // Avatar remoto de proveedor OAuth (dominio arbitrario); se usa <img> a propósito.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image ?? undefined}
      className="custom-box"
      alt={alt}
      onError={() => setFailedUrl(image ?? null)}
    />
  );
}
