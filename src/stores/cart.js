import { defineStore } from 'pinia';

function loadCart() {
  const saved = localStorage.getItem('cart');
  return saved ? JSON.parse(saved) : { restaurant: null, items: [] };
}

export const useCartStore = defineStore('cart', {
  state: () => loadCart(),

  getters: {
    count(state) {
      let sum = 0;
      for (const item of state.items) {
        sum = sum + item.quantity;
      }
      return sum;
    },
    total(state) {
      let sum = 0;
      for (const item of state.items) {
        sum = sum + item.price * item.quantity;
      }
      return sum;
    },
  },

  actions: {
    save() {
      const cart = { restaurant: this.restaurant, items: this.items };
      localStorage.setItem('cart', JSON.stringify(cart));
    },

    add(restaurant, menuItem) {
      if (this.restaurant && this.restaurant._id !== restaurant._id) {
        const ok = confirm(
          `Your cart has items from ${this.restaurant.name}. Start a new cart?`,
        );
        if (!ok) return;
        this.items = [];
      }
      this.restaurant = { _id: restaurant._id, name: restaurant.name };

      const found = this.items.find((item) => item._id === menuItem._id);
      if (found) {
        found.quantity = found.quantity + 1;
      } else {
        this.items.push({
          _id: menuItem._id,
          name: menuItem.name,
          price: menuItem.price,
          quantity: 1,
        });
      }
      this.save();
    },

    changeQuantity(item, step) {
      item.quantity = item.quantity + step;
      if (item.quantity < 1) {
        this.remove(item._id);
        return;
      }
      this.save();
    },

    remove(id) {
      this.items = this.items.filter((item) => item._id !== id);
      if (this.items.length === 0) this.restaurant = null;
      this.save();
    },

    clear() {
      this.restaurant = null;
      this.items = [];
      this.save();
    },
  },
});
