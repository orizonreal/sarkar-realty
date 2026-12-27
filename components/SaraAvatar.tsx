/** Sara's still picture, already round. Always decorative: her name stands beside it. */
export const SaraAvatar = ({ size, className = "" }: { size: number; className?: string }) => (
  // Ready-made sizes, so the image optimiser is not needed
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src="/sara/sara-avatar-128.webp"
    srcSet={[1, 2, 3].map((x) => `/sara/sara-avatar-${size * x <= 64 ? 64 : size * x <= 128 ? 128 : 256}.webp ${x}x`).join(", ")}
    width={size}
    height={size}
    alt=""
    decoding="async"
    className={`flex-none rounded-full ${className}`}
    style={{ width: size, height: size }}
  />
);
