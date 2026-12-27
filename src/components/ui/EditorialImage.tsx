interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  ratio?: string;
  priority?: boolean;
  objectPosition?: string;
}

/**
 * Shared local-image frame used across the editorial site.
 *
 * Keeping the frame and image separate lets each section control its crop while
 * preserving a consistent loading, hover, and dark-mode surface treatment.
 */
export function EditorialImage({
  src,
  alt,
  className = '',
  imageClassName = '',
  ratio,
  priority = false,
  objectPosition = 'center',
}: EditorialImageProps) {
  return (
    <div
      className={`relative isolate overflow-hidden bg-[var(--surface)] ${className}`}
      style={ratio ? { aspectRatio: ratio } : undefined}
    >
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className={`absolute inset-0 h-full w-full object-cover ${imageClassName}`}
        style={{ objectPosition }}
      />
    </div>
  );
}
