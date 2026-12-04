import { useState, type ImgHTMLAttributes, type SyntheticEvent } from 'react';

type TribeImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  priority?: boolean;
};

/** Keeps a soft image placeholder visible until the photo has decoded, then fades it in. */
export function TribeImage({
  priority = false,
  className = '',
  onLoad,
  onError,
  ...props
}: TribeImageProps) {
  const [loaded, setLoaded] = useState(false);

  const handleLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    setLoaded(true);
    onLoad?.(event);
  };

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    setLoaded(true);
    onError?.(event);
  };

  return (
    <img
      {...props}
      className={`ht-image${loaded ? ' is-loaded' : ''}${className ? ` ${className}` : ''}`}
      loading={priority ? 'eager' : props.loading ?? 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : props.fetchPriority ?? 'auto'}
      onLoad={handleLoad}
      onError={handleError}
    />
  );
}
