'use client';

import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import { Product } from '@/lib/products';
import { useStore } from '@/lib/store';

interface ProductCard3DProps {
  product: Product;
}

export default function ProductCard3D({ product }: ProductCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;

  const { cart, wishlist, addToCart, toggleWishlist } = useStore();

  const isWishlisted = wishlist.includes(product.id);
  const cartItem = cart.find((i) => i.product.id === product.id);
  const inCartQty = cartItem ? cartItem.quantity : 0;
  const isOutOfStock = product.stock <= 0;
  const isMaxInCart = inCartQty >= product.stock;

  // 3D Motion Values
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 220, mass: 0.6 };
  const smoothX = useSpring(x, springConfig);
  const smoothY = useSpring(y, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], shouldReduceMotion ? [0, 0] : [14, -14]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], shouldReduceMotion ? [0, 0] : [-14, 14]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / rect.width - 0.5;
    const yPct = mouseY / rect.height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative h-full [perspective:1000px]"
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative flex h-full flex-col justify-between overflow-hidden rounded-[20px] border border-white/10 bg-white/[0.03] p-5 shadow-xl transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.05] focus-within:ring-2 focus-within:ring-[#06B6D4]"
      >
        {/* Layer 1: Atmospheric Background Gradient & Glare */}
        <div
          className="pointer-events-none absolute -inset-px rounded-[20px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(400px circle at 50% 0%, ${product.color}25, transparent 70%)`,
          }}
        />

        {/* Layer 2: Image & Top Badges (translateZ: 30px) */}
        <div
          style={{ transform: shouldReduceMotion ? 'none' : 'translateZ(30px)' }}
          className="relative transition-transform duration-200"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-black/40">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

            {/* Category / Badge Tags */}
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              <span className="rounded-md border border-white/15 bg-black/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/90 backdrop-blur-md">
                {product.category}
              </span>
              {product.badge && (
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-md ${
                    isOutOfStock
                      ? 'bg-red-500/80 border border-red-400/40'
                      : 'bg-gradient-to-r from-violet-600 to-cyan-500'
                  }`}
                >
                  {product.badge}
                </span>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
              className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 backdrop-blur-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                isWishlisted
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                  : 'bg-black/50 text-white/70 hover:bg-black/80 hover:text-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Layer 3: Info & Description (translateZ: 20px) */}
        <div
          style={{ transform: shouldReduceMotion ? 'none' : 'translateZ(20px)' }}
          className="mt-4 flex flex-1 flex-col justify-between transition-transform duration-200"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-black tracking-tight text-white transition-colors group-hover:text-cyan-300 line-clamp-1">
                {product.name}
              </h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-400 line-clamp-2">
              {product.description}
            </p>
          </div>

          {/* Pricing & Stock Meta */}
          <div className="mt-4 border-t border-white/5 pt-3">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-black text-white">${product.price}</span>
                {product.compareAtPrice > product.price && (
                  <span className="text-xs text-gray-500 line-through">
                    ${product.compareAtPrice}
                  </span>
                )}
              </div>
              <div className="text-[11px] font-semibold">
                {isOutOfStock ? (
                  <span className="text-red-400">Sold Out</span>
                ) : product.stock <= 3 ? (
                  <span className="text-amber-400">Only {product.stock} left</span>
                ) : (
                  <span className="text-emerald-400">{product.stock} in stock</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Layer 4: Action Button (translateZ: 25px) */}
        <div
          style={{ transform: shouldReduceMotion ? 'none' : 'translateZ(25px)' }}
          className="mt-4"
        >
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={isOutOfStock || isMaxInCart}
            aria-label={`Add ${product.name} to cart`}
            className={`relative flex w-full items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs font-black uppercase tracking-wider transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
              isOutOfStock
                ? 'cursor-not-allowed bg-white/5 text-gray-500 border border-white/5'
                : isMaxInCart
                ? 'bg-emerald-950/40 border border-emerald-500/40 text-emerald-300'
                : 'bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 text-white shadow-lg shadow-violet-600/20 hover:brightness-110 active:scale-[0.98]'
            }`}
          >
            {isOutOfStock ? (
              'Out of Stock'
            ) : isMaxInCart ? (
              <>
                <Check className="h-4 w-4" />
                <span>Max In Cart ({inCartQty})</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                <span>Add To Cart {inCartQty > 0 ? `(${inCartQty})` : ''}</span>
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
