'use client';

import Image from 'next/image';
import { useState } from 'react';

/**
 * A project's image. The address is typed in by hand in the admin, so it may be wrong or point to
 * another site: other sites' images skip the optimizer (which refuses unknown hosts), and an image
 * that fails to load is hidden instead of leaving a broken icon.
 */
export default function ProjectImage({
  src,
  alt,
  width,
  height,
  frameClassName,
  className,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  frameClassName: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  const isLocal = src.startsWith('/') && !src.startsWith('//');
  if (failed || !(isLocal || /^https?:\/\//.test(src))) return null;

  return (
    <div className={frameClassName}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        unoptimized={!isLocal}
        onError={() => setFailed(true)}
        className={className}
      />
    </div>
  );
}
