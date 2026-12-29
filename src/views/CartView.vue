<script>
import { useCartStore } from '@/stores/cart';
import { createOrder } from '@/services/orderService';

export default {
  data() {
    return {
      cart: useCartStore(),
      customerName: '',
      customerPhone: localStorage.getItem('phone') || '',
      error: '',
      saving: false,
    };
  },

  methods: {
    async placeOrder() {
      if (this.saving) return;
      this.saving = true;
      this.error = '';
      try {
        const result = await createOrder({
          customerName: this.customerName,
          customerPhone: this.customerPhone,
          restaurant: this.cart.restaurant._id,
          items: this.cart.items.map((item) => ({
            menuItem: item._id,
            quantity: item.quantity,
          })),
        });
        localStorage.setItem('phone', result.data.customerPhone);
        this.cart.clear();
        this.$router.push(`/orders/${result.data._id}`);
      } catch (err) {
        this.error = err.message;
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>

<template>
  <h1 class="text-2xl font-bold">Cart and checkout</h1>
  <p v-if="cart.items.length === 0">Your cart is empty.</p>

  <div v-else>
    <h2 class="my-4 text-xl font-bold">{{ cart.restaurant.name }}</h2>

    <div
      v-for="item in cart.items"
      :key="item._id"
      class="flex flex-wrap items-center gap-2 border-b-2 border-black py-2"
    >
      <span class="mr-auto">
        <b>{{ item.name }}</b> · ${{ item.price.toFixed(2) }}
      </span>
      <button
        class="border-2 border-black px-3 py-1"
        @click="cart.changeQuantity(item, -1)"
      >
        -
      </button>
      <span>{{ item.quantity }}</span>
      <button
        class="border-2 border-black px-3 py-1"
        @click="cart.changeQuantity(item, 1)"
      >
        +
      </button>
      <button
        class="border-2 border-black px-3 py-1"
        @click="cart.remove(item._id)"
      >
        Remove
      </button>
    </div>

    <p class="my-4 font-bold">Estimated total: ${{ cart.total.toFixed(2) }}</p>

    <form class="grid gap-2" @submit.prevent="placeOrder">
      <input
        v-model="customerName"
        placeholder="Your name"
        class="border-2 border-black p-2"
      />
      <input
        v-model="customerPhone"
        placeholder="Your phone"
        class="border-2 border-black p-2"
      />
      <p v-if="error" class="font-bold text-red-600">{{ error }}</p>
      <button
        :disabled="saving"
        class="bg-black px-4 py-2 font-bold text-white disabled:opacity-40"
      >
        {{ saving ? 'Sending...' : 'Place order' }}
      </button>
    </form>
  </div>
</template>
