import type { Category, CategorySlug } from '../types/catalogue.types';

export const CATEGORIES: Category[] = [
  { slug: 'coloracao', name: 'Coloração' },
  { slug: 'descoloracao-oxidantes', name: 'Descoloração e oxidantes' },
  { slug: 'tratamento-cuidado', name: 'Tratamento e cuidado capilar' },
  { slug: 'styling', name: 'Styling' },
  { slug: 'aparelhos-acessorios', name: 'Aparelhos e acessórios' },
  { slug: 'barbearia', name: 'Barbearia' },
  { slug: 'depilacao', name: 'Depilação' },
  { slug: 'unhas-pestanas', name: 'Unhas e pestanas' },
  { slug: 'estetica-pele', name: 'Estética e pele' },
  { slug: 'descartaveis-texteis', name: 'Descartáveis e têxteis' },
];

export const CATEGORY_NAMES = Object.fromEntries(
  CATEGORIES.map((category) => [category.slug, category.name]),
) as Record<CategorySlug, string>;
