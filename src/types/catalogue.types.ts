export type CategorySlug =
  | 'coloracao'
  | 'descoloracao-oxidantes'
  | 'tratamento-cuidado'
  | 'styling'
  | 'aparelhos-acessorios'
  | 'barbearia'
  | 'depilacao'
  | 'unhas-pestanas'
  | 'estetica-pele'
  | 'descartaveis-texteis';

export interface Category {
  slug: CategorySlug;
  name: string;
}

export interface Brand {
  slug: string;
  name: string;
  priceTableYear: number;
  priceType?: 'recommendedRetail';
}

export interface Variant {
  id: string;
  label?: string;
  reference?: string;
  ean?: string;
  priceCents: number;
  unitsPerBox?: number;
  image?: string;
}

export interface Product {
  slug: string;
  brandSlug: string;
  line?: string;
  category: CategorySlug;
  name: string;
  description?: string;
  variants: Variant[];
}

export interface Catalogue {
  brands: Brand[];
  products: Product[];
}
