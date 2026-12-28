import { beforeEach, describe, expect, it } from 'vitest';
import { selectTotalCount, selectTotalPrice, useShopStore } from './useShopStore';
import type { Product } from '../types/product';

const sampleProduct: Product = {
  id: 101,
  title: 'Тестовая клавиатура',
  price: 100,
  description: 'Описание',
  category: 'Периферия',
  image: 'data:image/svg+xml;utf8,<svg xmlns="http://w3.org"/>',
};

const secondProduct: Product = {
  ...sampleProduct,
  id: 102,
  title: 'Тестовая мышь',
  price: 50,
};

beforeEach(() => {
  localStorage.clear();
  useShopStore.setState({ items: [] });
});

describe('useShopStore actions & selectors', () => {
  it('добавляет товар и увеличивает количество при повторном добавлении', () => {
    useShopStore.getState().addItem(sampleProduct);
    useShopStore.getState().addItem(sampleProduct);
    useShopStore.getState().addItem(secondProduct);

    const state = useShopStore.getState();
    expect(state.items).toHaveLength(2);
    expect(selectTotalCount(state)).toBe(3);
    expect(selectTotalPrice(state)).toBe(250);
  });

  it('обновляет количество и удаляет товар при quantity <= 0', () => {
    useShopStore.getState().addItem(sampleProduct);
    useShopStore.getState().updateQuantity(sampleProduct.id, 4);
    expect(selectTotalCount(useShopStore.getState())).toBe(4);

    useShopStore.getState().updateQuantity(sampleProduct.id, 0);
    expect(useShopStore.getState().items).toHaveLength(0);
  });

  it('удаляет позицию через removeItem и очищает корзину через clearCart', () => {
    useShopStore.getState().addItem(sampleProduct);
    useShopStore.getState().addItem(secondProduct);

    useShopStore.getState().removeItem(sampleProduct.id);
    expect(useShopStore.getState().items).toHaveLength(1);

    useShopStore.getState().clearCart();
    expect(useShopStore.getState().items).toHaveLength(0);
    expect(selectTotalPrice(useShopStore.getState())).toBe(0);
  });

  it('сохраняет корзину в localStorage через persist middleware', () => {
    useShopStore.getState().addItem(sampleProduct);

    const savedRaw = localStorage.getItem('mini-shop-cart');
    expect(savedRaw).not.toBeNull();
    expect(savedRaw).toContain('Тестовая клавиатура');
  });
});
