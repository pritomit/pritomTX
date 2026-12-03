import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Product, PRODUCTS, Coupon, COUPONS } from './products';

/**
 * ARCHITECTURAL CONSTRAINT & INVENTORY CONCURRENCY NOTE:
 * Stock limits are enforced strictly within this client-side local cart store.
 * In a real-world multi-user production e-commerce application, purely client-side
 * stock checks cannot prevent cross-user oversell race conditions. True inventory
 * integrity requires atomic database operations (e.g., MongoDB `$inc` with `-quantity`
 * guard, or SQL transactions with row-level locks `SELECT ... FOR UPDATE`) executed
 * inside server-side order fulfillment APIs.
 */

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  couponCode?: string;
}

interface CartStore {
  cart: CartItem[];
  wishlist: string[];
  coupon: Coupon | null;
  orders: Order[];
  lastMessage: string | null;

  // Actions
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  checkoutDemo: () => Order | null;
  clearToast: () => void;
}

export const useStore = create<CartStore>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      coupon: null,
      orders: [],
      lastMessage: null,

      addToCart: (product: Product, quantity: number = 1) => {
        const state = get();
        // Lookup fresh product reference to ensure up-to-date catalogue stock
        const liveProduct = PRODUCTS.find((p) => p.id === product.id) || product;

        if (liveProduct.stock <= 0) {
          set({ lastMessage: `"${liveProduct.name}" is currently sold out.` });
          return;
        }

        const existingItem = state.cart.find((item) => item.product.id === liveProduct.id);
        const currentQty = existingItem ? existingItem.quantity : 0;
        const requestedQty = currentQty + quantity;

        if (requestedQty > liveProduct.stock) {
          const maxAddable = Math.max(0, liveProduct.stock - currentQty);
          if (maxAddable > 0) {
            set({
              cart: state.cart.map((item) =>
                item.product.id === liveProduct.id ? { ...item, quantity: liveProduct.stock } : item
              ),
              lastMessage: `Capped at max available stock (${liveProduct.stock}) for "${liveProduct.name}".`,
            });
          } else {
            set({
              lastMessage: `Cannot add more. Max stock limit (${liveProduct.stock}) reached for "${liveProduct.name}".`,
            });
          }
          return;
        }

        if (existingItem) {
          set({
            cart: state.cart.map((item) =>
              item.product.id === liveProduct.id ? { ...item, quantity: requestedQty } : item
            ),
            lastMessage: `Updated "${liveProduct.name}" quantity to ${requestedQty}.`,
          });
        } else {
          set({
            cart: [...state.cart, { product: liveProduct, quantity: requestedQty }],
            lastMessage: `Added "${liveProduct.name}" to cart.`,
          });
        }
      },

      removeFromCart: (productId: string) => {
        const state = get();
        const itemToRemove = state.cart.find((i) => i.product.id === productId);
        set({
          cart: state.cart.filter((item) => item.product.id !== productId),
          lastMessage: itemToRemove ? `Removed "${itemToRemove.product.name}" from cart.` : 'Item removed.',
        });
      },

      setQuantity: (productId: string, quantity: number) => {
        const state = get();
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }

        const existingItem = state.cart.find((i) => i.product.id === productId);
        if (!existingItem) return;

        const liveProduct = PRODUCTS.find((p) => p.id === productId) || existingItem.product;

        if (quantity > liveProduct.stock) {
          set({
            cart: state.cart.map((item) =>
              item.product.id === productId ? { ...item, quantity: liveProduct.stock } : item
            ),
            lastMessage: `Cannot exceed available stock (${liveProduct.stock}).`,
          });
          return;
        }

        set({
          cart: state.cart.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item
          ),
          lastMessage: `Updated "${liveProduct.name}" quantity to ${quantity}.`,
        });
      },

      clearCart: () => {
        set({ cart: [], lastMessage: 'Cart cleared.' });
      },

      toggleWishlist: (productId: string) => {
        const state = get();
        const exists = state.wishlist.includes(productId);
        const product = PRODUCTS.find((p) => p.id === productId);
        const name = product ? product.name : 'Product';

        if (exists) {
          set({
            wishlist: state.wishlist.filter((id) => id !== productId),
            lastMessage: `Removed "${name}" from wishlist.`,
          });
        } else {
          set({
            wishlist: [...state.wishlist, productId],
            lastMessage: `Saved "${name}" to wishlist.`,
          });
        }
      },

      applyCoupon: (code: string) => {
        const normalized = code.trim().toUpperCase();
        const matched = COUPONS[normalized];

        if (!matched) {
          set({ lastMessage: `Coupon "${code}" is invalid or expired.` });
          return false;
        }

        set({
          coupon: matched,
          lastMessage: `Coupon "${matched.code}" applied: ${matched.discountPercent}% OFF!`,
        });
        return true;
      },

      removeCoupon: () => {
        set({ coupon: null, lastMessage: 'Coupon removed.' });
      },

      checkoutDemo: () => {
        const state = get();
        if (state.cart.length === 0) {
          set({ lastMessage: 'Your cart is empty. Add items before checkout.' });
          return null;
        }

        // Revalidate every item stock against catalogue
        for (const item of state.cart) {
          const live = PRODUCTS.find((p) => p.id === item.product.id);
          if (!live || live.stock < item.quantity) {
            set({
              lastMessage: `Checkout failed: ${item.product.name} only has ${live ? live.stock : 0} left in stock.`,
            });
            return null;
          }
        }

        const subtotal = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
        const discountRate = state.coupon ? state.coupon.discountPercent / 100 : 0;
        const discount = Math.round(subtotal * discountRate * 100) / 100;
        const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);

        const orderId = `PX-${Date.now().toString(36).toUpperCase()}`;
        const newOrder: Order = {
          id: orderId,
          date: new Date().toISOString(),
          items: [...state.cart],
          subtotal,
          discount,
          total,
          couponCode: state.coupon ? state.coupon.code : undefined,
        };

        const updatedOrders = [newOrder, ...state.orders].slice(0, 50);

        set({
          orders: updatedOrders,
          cart: [],
          coupon: null,
          lastMessage: `Demo Order ${orderId} confirmed! Check order history.`,
        });

        return newOrder;
      },

      clearToast: () => {
        set({ lastMessage: null });
      },
    }),
    {
      name: 'pritomx-elite-store-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        cart: state.cart,
        wishlist: state.wishlist,
        coupon: state.coupon,
        orders: state.orders,
      }),
    }
  )
);
