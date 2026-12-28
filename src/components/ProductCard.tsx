import { useShopStore } from '../store/useShopStore';
import type { Product } from '../types/product';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const quantity = useShopStore(
    (state) => state.items.find((item) => item.product.id === product.id)?.quantity ?? 0,
  );
  const addItem = useShopStore((state) => state.addItem);
  const updateQuantity = useShopStore((state) => state.updateQuantity);

  return (
    <article className="product-card">
      <img src={product.image} alt={product.title} />
      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <h3>{product.title}</h3>
        <p className="product-desc">{product.description}</p>
        <div className="product-footer">
          <strong className="product-price">${product.price.toFixed(2)}</strong>
          {quantity === 0 ? (
            <button type="button" onClick={() => addItem(product)}>
              В корзину
            </button>
          ) : (
            <div className="qty-controls">
              <button
                type="button"
                aria-label={`Уменьшить ${product.title}`}
                onClick={() => updateQuantity(product.id, quantity - 1)}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                aria-label={`Увеличить ${product.title}`}
                onClick={() => updateQuantity(product.id, quantity + 1)}
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
