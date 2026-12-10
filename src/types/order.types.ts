import type { Brand, Product, Variant } from './catalogue.types';

export interface CartItem {
  variantId: string;
  quantity: number;
  note: string;
}

export interface OrderLine {
  brand: Brand;
  product: Product;
  variant: Variant;
  quantity: number;
  note: string;
}

export type DeliveryMethod = 'pickup' | 'delivery';

export interface CustomerDetails {
  name: string;
  businessName: string;
  taxNumber: string;
  town: string;
  deliveryMethod: DeliveryMethod;
  deliveryAddress: string;
  notes: string;
}
