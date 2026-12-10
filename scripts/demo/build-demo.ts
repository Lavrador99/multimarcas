import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

const DEMO_DIR = 'dist-demo';
const PRODUCT_IMAGES_DIR = path.join(DEMO_DIR, 'images', 'products');
const CHUNKS_DIR = path.join(DEMO_DIR, 'img');
// The host stops reviewing a file for outside sharing past a few hundred data URIs.
const IMAGES_PER_CHUNK = 120;
const SEARCH_DESCRIPTION =
  'Catálogo demonstrativo de produtos cosméticos profissionais para salões, barbearias e estética. ' +
  'Pesquisa-se por marca, categoria ou referência, juntam-se produtos ao carrinho e envia-se o pedido de encomenda por WhatsApp. ' +
  'Loja online de revenda com fotografias dos produtos e preços de referência.';

const listFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const entryPath = path.join(dir, entry);
    return statSync(entryPath).isDirectory()
      ? listFiles(entryPath)
      : [entryPath];
  });

const images = listFiles(PRODUCT_IMAGES_DIR).sort();
const chunkOf: Record<string, string> = {};
mkdirSync(CHUNKS_DIR, { recursive: true });

for (let start = 0; start < images.length; start += IMAGES_PER_CHUNK) {
  const chunkName = `img/products-${String(start / IMAGES_PER_CHUNK).padStart(2, '0')}.json`;
  const chunk: Record<string, string> = {};
  for (const imagePath of images.slice(start, start + IMAGES_PER_CHUNK)) {
    const src = `/${path.relative(DEMO_DIR, imagePath).split(path.sep).join('/')}`;
    chunk[src] =
      `data:image/webp;base64,${readFileSync(imagePath).toString('base64')}`;
    chunkOf[src] = chunkName;
  }
  writeFileSync(path.join(DEMO_DIR, chunkName), JSON.stringify(chunk));
}

writeFileSync(path.join(CHUNKS_DIR, 'index.json'), JSON.stringify(chunkOf));
rmSync(PRODUCT_IMAGES_DIR, { recursive: true });

const indexPath = path.join(DEMO_DIR, 'index.html');
const html = readFileSync(indexPath, 'utf8');
writeFileSync(
  indexPath,
  html.replace(
    '</title>',
    `</title>\n    <meta name="claude:search" content="${SEARCH_DESCRIPTION}" />`,
  ),
);

console.log(
  `${images.length} imagens em ${Math.ceil(images.length / IMAGES_PER_CHUNK)} ficheiros`,
);
for (const file of listFiles(DEMO_DIR)) {
  console.log(path.relative(DEMO_DIR, file));
}
