<!-- TODO: build this screen. Use the Options API or the Composition API. -->
<script>
import { getOrder } from '@/services/orderService';

const MESSAGES = {
  pending: 'Waiting for the restaurant',
  preparing: 'Your food is being prepared',
  delivered: 'Delivered. Enjoy your meal!',
  cancelled: 'This order was cancelled',
};

export default {
  data() {
    return {
      order: null,
      error: '',
      timer: null,
      messages: MESSAGES,
    };
  },

  created() {
    this.loadOrder();
    this.timer = setInterval(this.loadOrder, 5000);
  },

  beforeUnmount() {
    clearInterval(this.timer);
  },

  methods: {
    async loadOrder() {
      try {
        const result = await getOrder(this.$route.params.id);
        this.order = result.data;
        this.error = '';
        if (['delivered', 'cancelled'].includes(this.order.status)) {
          clearInterval(this.timer);
        }
      } catch (err) {
        this.error = err.message;
      }
    },
  },
};
</script>

<template>
  <h1 class="text-2xl font-bold">Order tracking</h1>

  <p v-if="error" class="font-bold text-red-600">{{ error }}</p>
  <p v-else-if="!order">Loading...</p>

  <div v-if="order" class="my-4 border-2 border-black p-4">
    <p class="text-xl font-bold">{{ order.status }}</p>
    <p>{{ messages[order.status] }}</p>

    <h2 class="mt-4 font-bold">
      {{ order.restaurant?.name || 'Deleted restaurant' }}
    </h2>
    <p>{{ new Date(order.createdAt).toLocaleString() }}</p>
    <p>{{ order.customerName }} · {{ order.customerPhone }}</p>
    <p v-if="order.driver">
      Driver: {{ order.driver.name }} · {{ order.driver.phone }}
    </p>

    <ul class="my-4">
      <li v-for="item in order.items" :key="item.menuItem">
        {{ item.quantity }} × {{ item.name }} · ${{
          (item.price * item.quantity).toFixed(2)
        }}
      </li>
    </ul>
    <p class="font-bold">Total: ${{ order.total.toFixed(2) }}</p>
  </div>
</template>
