import type { BiodataView } from './view';

/** The biodata photo, or the illustrated placeholder portrait used on sample documents. */
export function Avatar({ photo, tone = '#EFE3C8' }: { photo: Exclude<BiodataView['photo'], null>; tone?: string }) {
  if (photo !== 'placeholder') return <img src={photo.url} alt="" className="h-full w-full object-cover" />;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <rect width="100" height="100" fill={tone} />
      <path d="M20 100c0-24 14-36 30-36s30 12 30 36z" fill="#7B263A" opacity=".85" />
      <circle cx="50" cy="40" r="18" fill="#E3B796" />
      <path d="M31 40c0-16 8-24 20-24s19 8 19 24c-4-9-9-13-19-13s-16 4-20 13z" fill="#2B2423" />
    </svg>
  );
}
