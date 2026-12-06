import React, { useEffect, useRef, useState } from 'react';

interface FadeInImageProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  imgRef?: React.Ref<HTMLImageElement>;
}

export const FadeInImage: React.FC<FadeInImageProps> = ({
  imgRef,
  className = '',
  onLoad,
  onError,
  ...rest
}) => {
  const localRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  const assignRef = (node: HTMLImageElement | null) => {
    localRef.current = node;
    if (!imgRef) return;
    if (typeof imgRef === 'function') {
      imgRef(node);
    } else {
      (imgRef as React.MutableRefObject<HTMLImageElement | null>).current =
        node;
    }
  };

  useEffect(() => {
    const el = localRef.current;
    if (!el) return;
    if (el.complete && el.naturalWidth > 0) {
      const raf = requestAnimationFrame(() => setLoaded(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [rest.src]);

  const combinedClass = ['fade-img', loaded ? 'fade-img--loaded' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <img
      {...rest}
      ref={assignRef}
      className={combinedClass}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      onError={(e) => {
        setLoaded(true);
        onError?.(e);
      }}
    />
  );
};
