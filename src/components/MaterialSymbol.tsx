import type { CSSProperties } from 'react';

export function MaterialSymbol({
  name,
  size = 18,
  filled = false,
  weight = 500,
  className = '',
}: {
  name: string;
  size?: number;
  filled?: boolean;
  weight?: 400 | 500 | 600;
  className?: string;
}) {
  const style: CSSProperties = {
    fontSize: `${size}px`,
    fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' ${size >= 22 ? 24 : 20}`,
  };

  return (
    <span
      className={`material-symbols-rounded ms-icon${className ? ` ${className}` : ''}`}
      style={style}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
