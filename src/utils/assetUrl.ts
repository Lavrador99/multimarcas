const INLINE_ASSETS_INDEX = 'img/index.json';

type AssetMap = Record<string, string>;

const chunkRequests = new Map<string, Promise<AssetMap>>();

const fetchJson = (url: string): Promise<AssetMap> => {
  const request =
    chunkRequests.get(url) ??
    fetch(url).then((response) =>
      response.ok ? (response.json() as Promise<AssetMap>) : {},
    );
  chunkRequests.set(url, request);
  return request;
};

// The demo build bundles product images into a few JSON chunks of data URIs, because its host caps the number of files.
export const usesInlineAssets = import.meta.env.MODE === 'demo';

export const resolveInlineAsset = async (src: string) => {
  const chunkOf = await fetchJson(INLINE_ASSETS_INDEX);
  const chunk = chunkOf[src];
  return chunk ? (await fetchJson(chunk))[src] : undefined;
};
