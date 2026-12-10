import useAssetUrl from '../../hooks/useAssetUrl';

interface ProductImageProps {
  src?: string;
  alt: string;
  size?: 'small' | 'medium' | 'large';
}

const SIZE_CLASSES = {
  small: 'h-16 w-16 p-1 text-2xl',
  medium: 'aspect-square w-full p-6 text-6xl',
  large: 'aspect-square w-full p-10 text-8xl',
};

const ProductImage = ({ src, alt, size = 'medium' }: ProductImageProps) => {
  const url = useAssetUrl(src);

  return (
    <div
      className={`flex shrink-0 items-center justify-center bg-white ${SIZE_CLASSES[size]}`}
    >
      {src ? (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          className="max-h-full max-w-full object-contain"
        />
      ) : (
        <span aria-hidden className="font-display text-line select-none">
          M
        </span>
      )}
    </div>
  );
};

export default ProductImage;
