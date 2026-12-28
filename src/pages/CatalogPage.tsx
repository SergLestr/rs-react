import { ProductCard } from '../components/ProductCard';
import { useShopStore } from '../store/useShopStore';

export function CatalogPage() {
  const products = useShopStore((state) => state.products);

  return (
    <section>
      <h1>Каталог товаров</h1>
      <div className="products-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
