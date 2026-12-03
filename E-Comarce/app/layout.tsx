import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PRITOMX E-Commerce Elite 3D — Beyond Ordinary. Into Elite.',
  description:
    'Production-grade dark glassmorphic Next.js 14 e-commerce storefront featuring real-time 3D Three.js scene, persistent local state, and tactile interaction design.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="relative min-h-screen bg-[#07070B] text-gray-100 antialiased selection:bg-cyan-500/30 selection:text-white">
        {/* Ambient Radial Gradient Backdrops */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 left-1/4 h-[550px] w-[550px] rounded-full bg-violet-600/15 blur-[140px]" />
          <div className="absolute top-1/3 -right-36 h-[600px] w-[600px] rounded-full bg-cyan-500/12 blur-[150px]" />
          <div className="absolute -bottom-40 left-1/3 h-[600px] w-[600px] rounded-full bg-indigo-600/10 blur-[160px]" />
        </div>

        {children}
      </body>
    </html>
  );
}
