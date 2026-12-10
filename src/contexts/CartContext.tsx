import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import useStoredState from '../hooks/useStoredState';
import type { CartItem, CustomerDetails, OrderLine } from '../types/order.types';
import { useCatalogue } from './CatalogueContext';

interface CartValue {
  lines: OrderLine[];
  itemCount: number;
  customer: CustomerDetails;
  addItem: (variantId: string, quantity: number) => void;
  updateItem: (variantId: string, changes: Partial<Omit<CartItem, 'variantId'>>) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  updateCustomer: (changes: Partial<CustomerDetails>) => void;
}

const EMPTY_CUSTOMER: CustomerDetails = {
  name: '',
  businessName: '',
  taxNumber: '',
  town: '',
  deliveryMethod: 'pickup',
  deliveryAddress: '',
  notes: '',
};

const CartContext = createContext<CartValue | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider = ({ children }: CartProviderProps) => {
  const { variantsById } = useCatalogue();
  const [cart, setCart] = useStoredState<{ items: CartItem[] }>('multimarcas.cart', { items: [] });
  const [customer, setCustomer] = useStoredState<CustomerDetails>('multimarcas.customer', EMPTY_CUSTOMER);

  const lines = useMemo(
    () =>
      cart.items.flatMap((item) => {
        const entry = variantsById.get(item.variantId);
        return entry ? [{ ...entry, quantity: item.quantity, note: item.note }] : [];
      }),
    [cart.items, variantsById],
  );

  const addItem = useCallback(
    (variantId: string, quantity: number) =>
      setCart(({ items }) => {
        const existing = items.find((item) => item.variantId === variantId);
        return {
          items: existing
            ? items.map((item) =>
                item.variantId === variantId ? { ...item, quantity: item.quantity + quantity } : item,
              )
            : [...items, { variantId, quantity, note: '' }],
        };
      }),
    [setCart],
  );

  const updateItem = useCallback(
    (variantId: string, changes: Partial<Omit<CartItem, 'variantId'>>) =>
      setCart(({ items }) => ({
        items: items.map((item) => (item.variantId === variantId ? { ...item, ...changes } : item)),
      })),
    [setCart],
  );

  const removeItem = useCallback(
    (variantId: string) =>
      setCart(({ items }) => ({ items: items.filter((item) => item.variantId !== variantId) })),
    [setCart],
  );

  const clearCart = useCallback(() => setCart({ items: [] }), [setCart]);

  const updateCustomer = useCallback(
    (changes: Partial<CustomerDetails>) => setCustomer((current) => ({ ...current, ...changes })),
    [setCustomer],
  );

  const value = useMemo(
    () => ({
      lines,
      itemCount: lines.reduce((total, line) => total + line.quantity, 0),
      customer,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      updateCustomer,
    }),
    [lines, customer, addItem, updateItem, removeItem, clearCart, updateCustomer],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
