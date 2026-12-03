'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Heart,
  Search,
  X,
  Plus,
  Minus,
  Trash2,
  Clock,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Tag,
  AlertCircle,
} from 'lucide-react';
import ProductShowcase from '@/components/3d/ProductShowcase';
import ProductCard3D from '@/components/ui/ProductCard3D';
import { PRODUCTS, Category, COUPONS } from '@/lib/products';
import { useStore } from '@/lib/store';

const CATEGORIES: Category[] = ['All', 'Tech', 'Lifestyle', 'Audio', 'Gaming'];

export default function StorefrontPage() {
  const [mounted, setMounted] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [wishlistOnly, setWishlistOnly] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState<boolean>(false);
  const [couponInput, setCouponInput] = useState<string>('');

  const {
    cart,
    wishlist,
    coupon,
    orders,
    lastMessage,
    addToCart,
    removeFromCart,
    setQuantity,
    applyCoupon,
    removeCoupon,
    checkoutDemo,
    clearToast,
  } = useStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Keyboard navigation & accessibility: Escape key closes overlays
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCartOpen(false);
        setIsOrdersOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Auto-dismiss toast after 3.2 seconds
  useEffect(() => {
    if (lastMessage) {
      const timer = setTimeout(() => {
        clearToast();
      }, 3200);
      return () => clearTimeout(timer);
    }
  }, [lastMessage, clearToast]);

  const totalCartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (!coupon) return 0;
    return Math.round(cartSubtotal * (coupon.discountPercent / 100) * 100) / 100;
  }, [cartSubtotal, coupon]);

  const cartTotal = useMemo(() => {
    return Math.max(0, Math.round((cartSubtotal - discountAmount) * 100) / 100);
  }, [cartSubtotal, discountAmount]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      const matchesWishlist = !wishlistOnly || wishlist.includes(product.id);
      return matchesCategory && matchesSearch && matchesWishlist;
    });
  }, [searchQuery, selectedCategory, wishlistOnly, wishlist]);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const success = applyCoupon(couponInput);
    if (success) {
      setCouponInput('');
    }
  };

  const handleCheckout = () => {
    const order = checkoutDemo();
    if (order) {
      setIsCartOpen(false);
      setIsOrdersOpen(true);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setWishlistOnly(false);
  };

  return (
    <div className="relative min-h-screen bg-[#07070B] text-gray-100 selection:bg-cyan-500/30 selection:text-white">
      {/* ─────────────────────────────────────────────────────────
          STICKY HEADER
      ────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#07070B]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-cyan-400 p-[1px] shadow-lg shadow-violet-600/30">
              <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#07070B]">
                <Sparkles className="h-5 w-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <span className="text-lg font-black tracking-wider text-white">
                PRITOMX<span className="text-cyan-400">.</span>
              </span>
              <span className="ml-2 hidden rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-cyan-300 sm:inline-block">
                Elite 3D
              </span>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Orders History Button */}
            <button
              type="button"
              onClick={() => setIsOrdersOpen(true)}
              aria-label="View demo order history"
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-gray-300 backdrop-blur-md transition-all hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
            >
              <Clock className="h-4 w-4 text-violet-400" />
              <span className="hidden sm:inline">Orders</span>
              {mounted && orders.length > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] font-bold text-white">
                  {orders.length}
                </span>
              )}
            </button>

            {/* Wishlist Pill */}
            <button
              type="button"
              onClick={() => setWishlistOnly(!wishlistOnly)}
              aria-label={wishlistOnly ? 'Show all products' : 'Show wishlist items only'}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold backdrop-blur-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                wishlistOnly
                  ? 'border-rose-500/40 bg-rose-500/20 text-rose-300'
                  : 'border-white/10 bg-white/[0.04] text-gray-300 hover:border-white/20 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${wishlistOnly ? 'fill-rose-400 text-rose-400' : 'text-rose-400'}`} />
              <span className="hidden sm:inline">Wishlist</span>
              {mounted && wishlist.length > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Drawer Trigger */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open shopping cart containing ${totalCartCount} items`}
              className="relative flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-3.5 py-2 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-cyan-500/20 transition-all hover:brightness-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {mounted && totalCartCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-black text-[#07070B] shadow-sm">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────
          HERO SECTION
      ────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Column: Headlines & CTAs */}
            <div className="lg:col-span-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-violet-300 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                Next.js 14 • Spatial Web Experience
              </div>

              <h1 className="mt-6 text-4xl font-black tracking-tight text-white sm:text-5xl md:text-6xl lg:leading-[1.1]">
                Beyond Ordinary.{' '}
                <span className="bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
                  Into Elite.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base text-gray-400 sm:text-lg">
                Immerse yourself in precision craftsmanship. Experience tactile 3D kinetic interaction, instant local cart persistence, and luxury dark glassmorphism.
              </p>

              {/* Two Primary CTAs */}
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
                <a
                  href="#catalogue"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 px-7 py-3.5 text-xs font-black uppercase tracking-widest text-white shadow-xl shadow-violet-600/25 transition-all hover:brightness-110 active:scale-98 sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                <a
                  href="#showcase3d"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-7 py-3.5 text-xs font-black uppercase tracking-widest text-gray-200 backdrop-blur-md transition-all hover:border-cyan-400/50 hover:bg-white/[0.08] hover:text-white sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
                >
                  <Layers className="h-4 w-4 text-cyan-400" />
                  <span>Explore 3D</span>
                </a>
              </div>

              {/* Stats Row */}
              <div className="mt-12 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
                <div>
                  <div className="text-2xl font-black text-white sm:text-3xl">12</div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                    Fictional Items
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-black text-cyan-400 sm:text-3xl">4</div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                    Elite Categories
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-black text-violet-400 sm:text-3xl">3D UI</div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                    R3F Kinetics
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive 3D Showcase */}
            <div id="showcase3d" className="lg:col-span-6 scroll-mt-24">
              <ProductShowcase />
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────
          STOREFRONT CATALOGUE & FILTER CONTROLS
      ────────────────────────────────────────────────────────── */}
      <section id="catalogue" className="relative scroll-mt-20 border-t border-white/10 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header Title & Filter Bar */}
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="text-xs font-black uppercase tracking-widest text-cyan-400">
                Exclusive Inventory
              </div>
              <h2 className="mt-1 text-3xl font-black tracking-tight text-white sm:text-4xl">
                The Elite Showcase
              </h2>
            </div>

            {/* Live Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, gear, specs..."
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pr-9 pl-10 text-xs text-white placeholder-gray-500 backdrop-blur-md transition-all focus:border-cyan-400/60 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Pills & Wishlist Toggle */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-xl px-4 py-2 text-xs font-black uppercase tracking-wider transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                      isActive
                        ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-600/20'
                        : 'border border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/20 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Active Filters Summary or Reset */}
            {(searchQuery || selectedCategory !== 'All' || wishlistOnly) && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-bold uppercase tracking-wider text-cyan-400 hover:text-cyan-300 hover:underline"
              >
                Reset All Filters
              </button>
            )}
          </div>

          {/* Coupon Banner Helper */}
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-3 text-xs text-gray-300 backdrop-blur-md">
            <Tag className="h-4 w-4 text-cyan-400" />
            <span className="font-semibold text-white">Active Promo Codes:</span>
            <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-300">
              PRITOM10 (10% OFF)
            </span>
            <span className="rounded-md border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-violet-300">
              SAVE20 (20% OFF)
            </span>
            <span className="ml-auto text-[11px] text-gray-500">Apply code at checkout drawer</span>
          </div>

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <div className="my-16 flex flex-col items-center justify-center rounded-[20px] border border-white/10 bg-white/[0.02] p-12 text-center backdrop-blur-md">
              <AlertCircle className="h-10 w-10 text-gray-500" />
              <h3 className="mt-4 text-lg font-black text-white">No products found</h3>
              <p className="mt-1 text-xs text-gray-400">
                No items match your active search terms or category criteria.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product, idx) => {
                // Staggered fade-in capped at 0.3s
                const delay = Math.min(idx * 0.05, 0.3);
                return (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay, ease: 'easeOut' }}
                  >
                    <ProductCard3D product={product} />
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────
          CART DRAWER (SLIDE-IN FROM RIGHT)
      ────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Slide-out Drawer Panel */}
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Shopping Cart Drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0e0e16]/95 backdrop-blur-2xl shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-cyan-400" />
                  <h2 className="text-base font-black tracking-wider text-white uppercase">
                    Your Cart ({totalCartCount})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  aria-label="Close cart drawer"
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                {cart.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <ShoppingBag className="h-12 w-12 text-gray-600" />
                    <p className="mt-3 text-sm font-semibold text-gray-400">Your cart is empty.</p>
                    <p className="mt-1 text-xs text-gray-500">
                      Explore the elite 3D collection and add your gear.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsCartOpen(false)}
                      className="mt-6 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white hover:bg-white/[0.08]"
                    >
                      Browse Catalogue
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div
                        key={item.product.id}
                        className="flex gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-3.5 backdrop-blur-md"
                      >
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          loading="lazy"
                          className="h-16 w-16 rounded-lg object-cover bg-black/40"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-xs font-black text-white line-clamp-1">
                                {item.product.name}
                              </h4>
                              <div className="text-[11px] font-semibold text-cyan-400">
                                ${item.product.price}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.product.id)}
                              aria-label={`Remove ${item.product.name} from cart`}
                              className="text-gray-500 hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Quantity Controls & Local Stock Limit */}
                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center rounded-lg border border-white/10 bg-black/40">
                              <button
                                type="button"
                                onClick={() => setQuantity(item.product.id, item.quantity - 1)}
                                aria-label={`Decrease quantity of ${item.product.name}`}
                                className="p-1 text-gray-400 hover:text-white"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-8 text-center text-xs font-bold text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQuantity(item.product.id, item.quantity + 1)}
                                disabled={item.quantity >= item.product.stock}
                                aria-label={`Increase quantity of ${item.product.name}`}
                                className={`p-1 ${
                                  item.quantity >= item.product.stock
                                    ? 'cursor-not-allowed text-gray-600'
                                    : 'text-gray-400 hover:text-white'
                                }`}
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-[10px] text-gray-500">
                              Max: {item.product.stock}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Coupon Form & Summary Breakdown */}
              {cart.length > 0 && (
                <div className="border-t border-white/10 bg-black/30 p-6 space-y-4">
                  {/* Coupon Input Form */}
                  <div>
                    {coupon ? (
                      <div className="flex items-center justify-between rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2 text-xs text-cyan-300">
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-cyan-400" />
                          <span>
                            <strong className="font-mono">{coupon.code}</strong> applied ({coupon.discountPercent}% OFF)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          aria-label="Remove applied coupon"
                          className="text-cyan-400 hover:text-white"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleApplyCoupon} className="flex gap-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Coupon code (PRITOM10)"
                          className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs uppercase text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-xl border border-white/15 bg-white/[0.08] px-4 py-2 text-xs font-black uppercase tracking-wider text-white hover:bg-white/15"
                        >
                          Apply
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Pricing Breakdown */}
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-gray-400">
                      <span>Subtotal</span>
                      <span className="font-semibold text-white">${cartSubtotal.toFixed(2)}</span>
                    </div>
                    {coupon && (
                      <div className="flex justify-between text-cyan-400">
                        <span>Discount ({coupon.discountPercent}%)</span>
                        <span className="font-semibold">-${discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-black text-white">
                      <span>Total Due</span>
                      <span className="text-base text-cyan-400">${cartTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Checkout Action Button */}
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="w-full rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 py-3 text-xs font-black uppercase tracking-widest text-white shadow-lg shadow-cyan-500/20 hover:brightness-110 active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
                  >
                    Complete Demo Checkout
                  </button>

                  {/* Explicit Disclaimer */}
                  <p className="text-center text-[10px] text-gray-500">
                    No payment details collected. No real payment processed.
                  </p>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* ─────────────────────────────────────────────────────────
          ORDER HISTORY MODAL
      ────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {isOrdersOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOrdersOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
              aria-hidden="true"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Order History Modal"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 max-h-[85vh] w-full max-w-xl overflow-hidden rounded-[20px] border border-white/10 bg-[#0e0e16] p-6 shadow-2xl flex flex-col"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-violet-400" />
                  <h3 className="text-lg font-black tracking-wider text-white uppercase">
                    Past Demo Orders
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOrdersOpen(false)}
                  aria-label="Close order history modal"
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Order Items Scrollable */}
              <div className="flex-1 overflow-y-auto py-4 space-y-4">
                {orders.length === 0 ? (
                  <div className="py-12 text-center">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-gray-600" />
                    <p className="mt-3 text-sm font-semibold text-gray-400">
                      No demo orders recorded yet.
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Add items to your cart and test the zero-risk demo checkout.
                    </p>
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border border-white/10 bg-white/[0.02] p-4 backdrop-blur-md space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                        <div>
                          <div className="font-mono text-xs font-black text-white">{order.id}</div>
                          <div className="text-[10px] text-gray-400">
                            {new Date(order.date).toLocaleString()}
                          </div>
                        </div>
                        <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                          Demo order · No payment taken
                        </span>
                      </div>

                      {/* Items Brief */}
                      <div className="space-y-1 text-xs text-gray-300">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>
                              {item.quantity}x {item.product.name}
                            </span>
                            <span className="text-gray-400">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Financial Summary */}
                      <div className="flex items-center justify-between border-t border-white/5 pt-2 text-xs font-semibold">
                        <div className="text-gray-400">
                          {order.couponCode && (
                            <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] text-violet-300 mr-2">
                              Coupon: {order.couponCode}
                            </span>
                          )}
                          <span>Items: {order.items.reduce((s, i) => s + i.quantity, 0)}</span>
                        </div>
                        <div className="text-sm font-black text-cyan-400">
                          Total: ${order.total.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─────────────────────────────────────────────────────────
          TOAST FEEDBACK SYSTEM
      ────────────────────────────────────────────────────────── */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 px-4 w-full max-w-md"
      >
        <AnimatePresence>
          {lastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-cyan-500/30 bg-[#0e0e16]/95 px-4 py-3 text-xs font-semibold text-white shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-cyan-400 shrink-0" />
                <span>{lastMessage}</span>
              </div>
              <button
                type="button"
                onClick={clearToast}
                aria-label="Dismiss status notification"
                className="text-gray-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ─────────────────────────────────────────────────────────
          FOOTER & CRITICAL ADMINISTRATIVE DISCLAIMER
      ────────────────────────────────────────────────────────── */}
      <footer className="mt-20 border-t border-white/10 bg-[#050508] py-12 text-center text-xs text-gray-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-center gap-2">
            <span className="font-black tracking-widest text-white">PRITOMX ELITE 3D</span>
            <span>—</span>
            <span className="text-gray-400">Engineered for Next.js 14 App Router</span>
          </div>

          <p className="mx-auto max-w-2xl text-[11px] leading-relaxed text-gray-400">
            Admin note: frontend only. Catalogue, stock, coupons and demo orders are not backed by a production API.
          </p>

          <p className="text-[10px] text-gray-600">
            © {new Date().getFullYear()} PRITOMX Elite 3D. Fictional luxury spatial demo showcase.
          </p>
        </div>
      </footer>
    </div>
  );
}
