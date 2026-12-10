export default function Moon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M40 10a22 22 0 1 0 0 44 18 18 0 0 1 0-44z" fill="none" stroke="#C9A96E" strokeWidth="2" />
    </svg>
  );
}
