import type { ImgHTMLAttributes } from 'react';

type PropertyImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  asset: string;
};

/** Local, owner-supplied property photography with AVIF and WebP fallbacks. */
export default function PropertyImage({ asset, alt, loading = 'lazy', ...props }: PropertyImageProps) {
  const base = `/assets/images/${asset}`;

  return (
    <picture>
      <source srcSet={`${base}.avif`} type="image/avif" />
      <img src={`${base}.webp`} alt={alt} loading={loading} decoding="async" {...props} />
    </picture>
  );
}
