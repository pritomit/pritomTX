export type Category = 'All' | 'Tech' | 'Lifestyle' | 'Audio' | 'Gaming';

export interface Product {
  id: string;
  name: string;
  category: 'Tech' | 'Lifestyle' | 'Audio' | 'Gaming';
  description: string;
  price: number;
  compareAtPrice: number;
  stock: number;
  badge?: string;
  color: string;
  image: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  description: string;
}

export const COUPONS: Record<string, Coupon> = {
  PRITOM10: {
    code: 'PRITOM10',
    discountPercent: 10,
    description: '10% off any order',
  },
  SAVE20: {
    code: 'SAVE20',
    discountPercent: 20,
    description: '20% off high-tier elite orders',
  },
};

export const PRODUCTS: Product[] = [
  {
    id: 'px-01',
    name: 'Aetheris Spatial Headset Pro',
    category: 'Audio',
    description: 'Planar magnetic acoustic drivers with lossless low-latency audio transmission and adaptive ANC.',
    price: 349,
    compareAtPrice: 429,
    stock: 7,
    badge: 'Flagship',
    color: '#8B5CF6',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'px-02',
    name: 'Vortex Mechanical Cyberdeck',
    category: 'Gaming',
    description: 'Gasket-mounted hot-swap linear optical switches encased in CNC-machined aerospace aluminum.',
    price: 219,
    compareAtPrice: 279,
    stock: 12,
    badge: 'Popular',
    color: '#06B6D4',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'px-03',
    name: 'Chronos Quantum Smartwatch',
    category: 'Lifestyle',
    description: 'Titanium sapphire dual-display wearable with 14-day battery life and biometric telemetry.',
    price: 399,
    compareAtPrice: 489,
    stock: 4,
    badge: 'Limited',
    color: '#A855F7',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'px-04',
    name: 'Nova Pro Ultra-Wide Mirrorless',
    category: 'Tech',
    description: 'Full-frame 8K 60fps cinematic imaging system with neural auto-focus and in-body stabilization.',
    price: 1899,
    compareAtPrice: 2199,
    stock: 3,
    badge: 'Elite Tier',
    color: '#3B82F6',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'px-05',
    name: 'HoloLens Cyber HUD Glasses',
    category: 'Tech',
    description: 'Micro-OLED waveguide optics with ambient gesture tracking and AI spatial mapping.',
    price: 649,
    compareAtPrice: 799,
    stock: 6,
    badge: 'Futuristic',
    color: '#06B6D4',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'px-06',
    name: 'Pulse Zero ANC Earbuds',
    category: 'Audio',
    description: 'Beryllium-coated drivers with true wireless spatial stage audio and waterproof IPX8 casing.',
    price: 179,
    compareAtPrice: 229,
    stock: 15,
    badge: 'Best Value',
    color: '#8B5CF6',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'px-07',
    name: 'Titanium Ergonomic Lumbar Chair',
    category: 'Lifestyle',
    description: 'Self-adjusting dynamic posture support with breathable carbon mesh and 4D armrests.',
    price: 899,
    compareAtPrice: 1099,
    stock: 2,
    badge: 'Only 2 Left',
    color: '#6366F1',
    image: 'https://images.unsplash.com/photo-1580481077195-c3f8b0568c07?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'px-08',
    name: 'Phantom Wireless Gaming Mouse',
    category: 'Gaming',
    description: 'Sub-49g ultralight composite shell with 32,000 DPI optical sensor and 8000Hz polling rate.',
    price: 129,
    compareAtPrice: 159,
    stock: 18,
    badge: 'Esports',
    color: '#EC4899',
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'px-09',
    name: 'Solaris GaN Charging Matrix 240W',
    category: 'Tech',
    description: 'Quad-port GaNFast power hub with real-time wattage display and intelligent heat distribution.',
    price: 119,
    compareAtPrice: 149,
    stock: 25,
    color: '#10B981',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'px-10',
    name: 'Apex Precision Drone 4K',
    category: 'Tech',
    description: 'Tri-directional obstacle avoidance drone with 45-minute flight time and RAW HDR video.',
    price: 949,
    compareAtPrice: 1199,
    stock: 5,
    badge: 'Pro Gear',
    color: '#F59E0B',
    image: 'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'px-11',
    name: 'Obsidian Minimalist Desk Pad',
    category: 'Lifestyle',
    description: 'Full-grain vegetal leather and hydrophobic wool felt mat designed for precision mouse glide.',
    price: 69,
    compareAtPrice: 89,
    stock: 0,
    badge: 'Sold Out',
    color: '#64748B',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'px-12',
    name: 'Echo Resonance Soundbar 5.1',
    category: 'Audio',
    description: 'Compact cinema soundbar with dedicated wireless down-firing subwoofer and Dolby Atmos.',
    price: 499,
    compareAtPrice: 629,
    stock: 8,
    badge: 'Hot',
    color: '#06B6D4',
    image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80',
  },
];
