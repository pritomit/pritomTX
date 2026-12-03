import AboutPage from "./about/page";
import CategoriesPage from "./categories/page";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <AboutPage />
      <section className="border-t border-border/60">
        <CategoriesPage />
      </section>
    </div>
  );
}
