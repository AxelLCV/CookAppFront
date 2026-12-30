import './Avatar.css';

type AvatarProps = { name: string; image?: string | null; size?: number };

/** The photo of someone, or the first letter of their name. */
export function Avatar({ name, image, size = 46 }: AvatarProps) {
  return (
    <span aria-hidden="true" className={`avatar${size > 60 ? ' avatar-large' : ''}`} style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {image ? <img src={image} alt="" /> : name.charAt(0).toUpperCase()}
    </span>
  );
}
