"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const fallback = "/images/primesec-hero-cctv-v2.webp";

export function BlogCover({ src, alt, ...props }: ImageProps) {
  const [failed, setFailed] = useState<ImageProps["src"]>();
  const image = failed === src ? fallback : src;
  return (
    <Image
      {...props}
      src={image}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={image === fallback ? undefined : () => setFailed(src)}
    />
  );
}
