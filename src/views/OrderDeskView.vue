<!-- TODO: build this screen. Use the Options API or the Composition API. -->
<script>
import {
  getOrders,
  updateOrderStatus,
  deleteOrder,
} from '@/services/orderService';

const NEXT_STATUSES = {
  pending: ['preparing', 'cancelled'],
  preparing: ['delivered'],
  delivered: [],
  cancelled: [],
};

export default {
  data() {
    return {
      orders: [],
      pagination: null,
      status: '',
      page: 1,
      loading: false,
      error: '',
      saving: false,
      nextStatuses: NEXT_STATUSES,
    };
  },

  created() {
    this.loadOrders();
  },

  methods: {
    async loadOrders() {
      this.loading = true;
      this.error = '';
      try {
        const result = await getOrders({
          status: this.status,
          page: this.page,
        });
        if (result.data.length === 0 && this.page > 1) {
          this.page = this.page - 1;
          await this.loadOrders();
          return;
        }
        this.orders = result.data;
        this.pagination = result.pagination;
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },

    applyFilter() {
      this.page = 1;
      this.loadOrders();
    },

    changePage(step) {
      this.page = this.page + step;
      this.loadOrders();
    },

    async changeStatus(order, status) {
      if (this.saving) return;
      if (status === 'cancelled' && !confirm('Cancel this order?')) return;
      this.saving = true;
      try {
        await updateOrderStatus(order._id, status);
      } catch (err) {
        alert(err.message);
      } finally {
        this.saving = false;
      }
      this.loadOrders();
    },

    async remove(order) {
      if (this.saving) return;
      if (!confirm(`Delete the order of ${order.customerName}?`)) return;
      this.saving = true;
      try {
        await deleteOrder(order._id);
      } catch (err) {
        alert(err.message);
      } finally {
        this.saving = false;
      }
      this.loadOrders();
    },
  },
};
</script>

<template>
  <h1 class="text-2xl font-bold">Order desk</h1>

  <select
    v-model="status"
    :disabled="loading"
    class="my-4 border-2 border-black p-2"
    @change="applyFilter"
  >
    <option value="">All orders</option>
    <option v-for="(next, name) in nextStatuses" :key="name" :value="name">
      {{ name }}
    </option>
  </select>

  <p v-if="loading">Loading...</p>
  <p v-else-if="error" class="font-bold text-red-600">{{ error }}</p>
  <p v-else-if="orders.length === 0">No orders found.</p>

  <div v-else>
    <div
      v-for="order in orders"
      :key="order._id"
      class="mb-4 border-2 border-black p-4"
    >
      <h2 class="font-bold">
        {{ order.customerName }} · {{ order.customerPhone }}
      </h2>
      <p>{{ order.restaurant?.name || 'Deleted restaurant' }}</p>
      <p>
        {{ order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ') }}
      </p>
      <p class="font-bold">
        ${{ order.total.toFixed(2) }} · {{ order.status }}
      </p>

      <div class="mt-2 flex flex-wrap gap-2">
        <button
          v-for="next in nextStatuses[order.status]"
          :key="next"
          :disabled="saving"
          class="bg-black px-3 py-1 font-bold text-white disabled:opacity-40"
          @click="changeStatus(order, next)"
        >
          {{ next }}
        </button>
        <button
          v-if="['pending', 'cancelled'].includes(order.status)"
          :disabled="saving"
          class="border-2 border-black px-3 py-1 disabled:opacity-40"
          @click="remove(order)"
        >
          Delete
        </button>
      </div>
    </div>

    <div class="flex items-center gap-4">
      <button
        :disabled="!pagination.hasPrevPage"
        class="border-2 border-black px-4 py-2 disabled:opacity-40"
        @click="changePage(-1)"
      >
        Previous
      </button>
      <span>Page {{ pagination.page }} / {{ pagination.totalPages }}</span>
      <button
        :disabled="!pagination.hasNextPage"
        class="border-2 border-black px-4 py-2 disabled:opacity-40"
        @click="changePage(1)"
      >
        Next
      </button>
    </div>
  </div>
</template>
