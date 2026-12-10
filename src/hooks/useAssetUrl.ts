import { useEffect, useState } from 'react';
import { resolveInlineAsset, usesInlineAssets } from '../utils/assetUrl';

const useAssetUrl = (src: string | undefined) => {
  const [inlineUrl, setInlineUrl] = useState<{ src: string; url?: string }>();

  useEffect(() => {
    if (!usesInlineAssets || !src) {
      return undefined;
    }
    let isCurrent = true;
    resolveInlineAsset(src).then((url) => {
      if (isCurrent) {
        setInlineUrl({ src, url });
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [src]);

  if (!usesInlineAssets) {
    return src;
  }
  return inlineUrl && inlineUrl.src === src ? inlineUrl.url : undefined;
};

export default useAssetUrl;
