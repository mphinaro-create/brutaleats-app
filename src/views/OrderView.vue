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
  <div class="mx-auto max-w-2xl">
    <h1>Order tracking</h1>

    <p v-if="error" class="error mt-6" role="alert">{{ error }}</p>
    <p v-else-if="!order" class="note" role="status">Loading...</p>

    <div v-if="order" class="mt-6">
      <div class="panel">
        <p class="text-xl font-bold" role="status">
          {{ messages[order.status] }}
        </p>
        <ol v-if="order.status !== 'cancelled'" class="mt-5 flex gap-2">
          <li
            v-for="(step, index) in steps"
            :key="step"
            class="flex-1 border-t-4 pt-2 text-sm font-semibold"
            :class="
              isDone(step)
                ? 'border-brand text-ink'
                : 'border-line text-muted'
            "
            :aria-current="step === order.status ? 'step' : undefined"
          >
            {{ isDone(step) ? '✓' : index + 1 }}
            <span class="inline-block first-letter:uppercase">{{ step }}</span>
          </li>
        </ol>
      </div>

      <div class="mt-8 flex flex-wrap items-baseline justify-between gap-2">
        <h2>{{ order.restaurant?.name || 'Deleted restaurant' }}</h2>
        <p class="text-sm text-muted">
          {{ new Date(order.createdAt).toLocaleString() }}
        </p>
      </div>

      <ul class="rows mt-3">
        <li
          v-for="item in order.items"
          :key="item.menuItem"
          class="flex justify-between gap-4 py-3"
        >
          <span>{{ item.quantity }} × {{ item.name }}</span>
          <span>${{ (item.price * item.quantity).toFixed(2) }}</span>
        </li>
      </ul>
      <p class="flex items-baseline justify-between py-3 font-semibold">
        Total
        <span class="text-2xl font-bold">${{ order.total.toFixed(2) }}</span>
      </p>

      <dl class="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt class="text-sm text-muted">Customer</dt>
          <dd class="font-semibold">{{ order.customerName }}</dd>
          <dd>{{ order.customerPhone }}</dd>
        </div>
        <div v-if="order.driver">
          <dt class="text-sm text-muted">Driver</dt>
          <dd class="font-semibold">{{ order.driver.name }}</dd>
          <dd>{{ order.driver.phone }}</dd>
        </div>
      </dl>

      <div class="mt-8 flex flex-wrap gap-2">
        <button class="btn btn-outline" @click="loadOrder">Refresh</button>
        <button
          v-if="order.status === 'pending'"
          :disabled="saving"
          class="btn btn-danger"
          @click="cancel"
        >
          Cancel order
        </button>
      </div>
    </div>
  </div>
</template>
