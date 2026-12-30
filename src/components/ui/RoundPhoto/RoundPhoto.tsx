import { ForkKnifeIcon } from '@phosphor-icons/react';
import './RoundPhoto.css';

type RoundPhotoProps = {
  src?: string | null;
  size: number;
  /** Red by default; white when it stands on red. */
  line?: 'primary' | 'white';
  /** Nothing chosen yet: a dashed circle. */
  isEmpty?: boolean;
};

/** A dish, always in a plain circle. Decorative: its name is written beside it. */
export function RoundPhoto({ src, size, line = 'primary', isEmpty = false }: RoundPhotoProps) {
  const thickness = size < 80 ? 3 : size < 150 ? 4 : 7;
  return (
    <span
      aria-hidden="true"
      className={`round-photo round-photo-${isEmpty ? 'empty' : line}`}
      style={{ width: size, height: size, borderWidth: isEmpty ? 2 : thickness }}
    >
      {src ? <img src={src} alt="" loading="lazy" /> : !isEmpty && <ForkKnifeIcon size={size * 0.4} />}
    </span>
  );
}
