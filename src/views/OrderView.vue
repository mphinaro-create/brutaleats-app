<script>
import { getOrder, updateOrderStatus } from '@/services/orderService';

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
      steps: ['pending', 'preparing', 'delivered'],
      saving: false,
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

    // the steps up to the current status are done
    isDone(step) {
      return this.steps.indexOf(step) <= this.steps.indexOf(this.order.status);
    },

    async cancel() {
      if (this.saving) return;
      if (!confirm('Cancel this order?')) return;
      this.saving = true;
      try {
        await updateOrderStatus(this.order._id, 'cancelled');
      } catch (err) {
        alert(err.message);
      } finally {
        this.saving = false;
      }
      this.loadOrder();
    },
  },
};
</script>

<template>
  <h1 class="text-2xl font-bold">Order tracking</h1>

  <p v-if="error" class="font-bold text-red-600">{{ error }}</p>
  <p v-else-if="!order">Loading...</p>

  <div v-if="order" class="my-4 border-2 border-black p-4">
    <p v-if="order.status === 'cancelled'" class="text-xl font-bold">
      cancelled
    </p>
    <ol v-else class="mb-2 flex flex-wrap gap-2">
      <li
        v-for="(step, index) in steps"
        :key="step"
        class="border-2 border-black px-3 py-1 font-bold"
        :class="{ 'bg-black text-white': isDone(step) }"
      >
        {{ isDone(step) ? '✓' : index + 1 }} {{ step }}
      </li>
    </ol>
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

    <div class="mt-4 flex gap-2">
      <button class="border-2 border-black px-4 py-2" @click="loadOrder">
        Refresh
      </button>
      <button
        v-if="order.status === 'pending'"
        :disabled="saving"
        class="bg-black px-4 py-2 font-bold text-white disabled:opacity-40"
        @click="cancel"
      >
        Cancel order
      </button>
    </div>
  </div>
</template>
