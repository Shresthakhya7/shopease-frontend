
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";

import { apiRequest, ApiError } from "@/lib/api";
import { useAuth } from "@/context/authContext";

export type Product = {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  image?: string | null;
  stock: number;
};

export type CartItem = {
  id: string;
  productId: string;
  name: string;
  description?: string | null;
  price: number;
  image?: string | null;
  stock: number;
  quantity: number;
};

type BackendCartItem = {
  id: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    description?: string | null;
    price: string | number;
    image?: string | null;
    stock: number;
  };
};

type CartResponse = {
  cart: {
    id: string;
    userId: string;
    items: BackendCartItem[];
  };
  totalItems: number;
  totalAmount: number;
};

type Order = {
  id: string;
  totalAmount?: number;
  createdAt?: string;
  status: string;
};

type CartContextType = {
  cart: CartItem[];
  orders: Order[];
  total: number;
  isReady: boolean;
  error: string | null;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  refreshCart: () => Promise<void>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Prevent outdated requests from updating the cart.
  const requestIdRef = useRef(0);

  const refreshCart = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    // Wait for authentication before requesting the cart.
    if (authLoading) {
      setIsReady(false);
      return;
    }

    // Guests must never request the protected cart endpoint.
    if (!user) {
      setCart([]);
      setTotal(0);
      setError(null);
      setIsReady(true);
      return;
    }

    try {
      setError(null);

      const data = await apiRequest<CartResponse>("/cart");

      // Ignore outdated responses.
      if (requestId !== requestIdRef.current) return;

      const formattedItems: CartItem[] = data.cart.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        name: item.product.name,
        description: item.product.description,
        price: Number(item.product.price),
        image: item.product.image,
        stock: item.product.stock,
        quantity: item.quantity,
      }));

      setCart(formattedItems);
      setTotal(Number(data.totalAmount));
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      if (err instanceof ApiError && err.status === 401) {
        setCart([]);
        setTotal(0);
        setError(null);
        return;
      }

      setError(
        err instanceof Error ? err.message : "Unable to load cart"
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setIsReady(true);
      }
    }
  }, [user?.id, authLoading]);

  // Load cart only after authentication finishes.
  useEffect(() => {
    if (authLoading) {
      setIsReady(false);
      return;
    }

    void refreshCart();

    return () => {
      // Invalidate requests when authentication changes.
      requestIdRef.current += 1;
    };
  }, [authLoading, user?.id, refreshCart]);

  const addToCart = async (
    product: Product,
    quantity = 1
  ) => {
    try {
      if (!user) {
        throw new Error("Please log in to add products to your cart.");
      }

      if (!product?.id || !Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Valid productId and quantity are required");
      }

      setError(null);

      await apiRequest("/cart", {
        method: "POST",
        body: JSON.stringify({
          productId: product.id,
          quantity,
        }),
      });

      await refreshCart();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to add product";

      setError(message);
      throw err;
    }
  };

  const updateQuantity = async (
    itemId: string,
    quantity: number
  ) => {
    if (!user) {
      throw new Error("Please log in to update your cart.");
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Quantity must be at least 1");
    }

    try {
      setError(null);

      await apiRequest(`/cart/${itemId}`, {
        method: "PUT",
        body: JSON.stringify({ quantity }),
      });

      await refreshCart();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to update quantity";

      setError(message);
      throw err;
    }
  };

  const removeFromCart = async (itemId: string) => {
    if (!user) {
      throw new Error("Please log in to remove cart items.");
    }

    try {
      setError(null);

      await apiRequest(`/cart/${itemId}`, {
        method: "DELETE",
      });

      await refreshCart();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to remove product";

      setError(message);
      throw err;
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        orders,
        total,
        isReady,
        error,
        addToCart,
        updateQuantity,
        removeFromCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
