import { Link } from 'react-router';
import { selectTotalPrice, useShopStore } from '../store/useShopStore';
import type { CartItem } from '../types/product';

function CartRow({ item }: { item: CartItem }) {
  const updateQuantity = useShopStore((state) => state.updateQuantity);
  const removeItem = useShopStore((state) => state.removeItem);

  return (
    <li className="cart-row">
      <img src={item.product.image} alt={item.product.title} />
      <div className="cart-row-info">
        <strong>{item.product.title}</strong>
        <span>${(item.product.price * item.quantity).toFixed(2)}</span>
      </div>
      <div className="qty-controls">
        <button
          type="button"
          aria-label={`Уменьшить ${item.product.title}`}
          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
        >
          −
        </button>
        <span>{item.quantity}</span>
        <button
          type="button"
          aria-label={`Увеличить ${item.product.title}`}
          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
        >
          +
        </button>
      </div>
      <button type="button" onClick={() => removeItem(item.product.id)}>
        Удалить
      </button>
    </li>
  );
}

export function CartPage() {
  const items = useShopStore((state) => state.items);
  const clearCart = useShopStore((state) => state.clearCart);
  const totalPrice = useShopStore(selectTotalPrice);

  if (items.length === 0) {
    return (
      <section className="empty-cart">
        <h1>Корзина пуста</h1>
        <Link to="/">Перейти в каталог</Link>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="cart-header">
        <h1>Корзина</h1>
        <button type="button" onClick={clearCart}>
          Очистить корзину
        </button>
      </div>
      <ul className="cart-list">
        {items.map((item) => (
          <CartRow key={item.product.id} item={item} />
        ))}
      </ul>
      <p className="cart-total">Общая сумма: ${totalPrice.toFixed(2)}</p>
    </section>
  );
}
