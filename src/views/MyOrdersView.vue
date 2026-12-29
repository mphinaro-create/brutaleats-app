<script>
import { getOrders } from '@/services/orderService';

export default {
  data() {
    return {
      phone: '',
      status: '',
      statuses: ['pending', 'preparing', 'delivered', 'cancelled'],
      orders: [],
      pagination: null,
      page: 1,
      loading: false,
      error: '',
    };
  },

  created() {
    this.loadFromUrl();
  },

  watch: {
    '$route.query'() {
      this.loadFromUrl();
    },
  },

  methods: {
    loadFromUrl() {
      const query = this.$route.query;
      // no phone in the address: use the phone of the last order
      this.phone = query.phone || localStorage.getItem('phone') || '';
      this.status = query.status || '';
      this.page = Number(query.page) || 1;
      this.loadOrders();
    },

    async loadOrders() {
      this.error = '';
      this.orders = [];
      this.pagination = null;
      if (!this.phone) return;

      this.loading = true;
      try {
        const result = await getOrders({
          customerPhone: this.phone,
          status: this.status,
          page: this.page,
        });
        this.orders = result.data;
        this.pagination = result.pagination;
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },

    findOrders() {
      const phone = this.phone.trim();
      if (!phone) return;
      const query = { phone };
      if (this.status) query.status = this.status;
      this.$router.push({ query });
    },

    changePage(step) {
      this.$router.push({
        query: { ...this.$route.query, page: this.page + step },
      });
    },
  },
};
</script>

<template>
  <h1>My orders</h1>

  <form
    class="my-6 flex flex-wrap items-end gap-3"
    @submit.prevent="findOrders"
  >
    <label class="label">
      Your phone
      <input v-model="phone" type="tel" autocomplete="tel" class="field" />
    </label>
    <label class="label">
      Status
      <select
        v-model="status"
        :disabled="loading"
        class="field w-auto capitalize"
        @change="findOrders"
      >
        <option value="">All statuses</option>
        <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
      </select>
    </label>
    <button :disabled="loading" class="btn btn-primary">Find orders</button>
  </form>

  <p v-if="loading" class="note" role="status">Loading...</p>
  <p v-else-if="error" class="error" role="alert">{{ error }}</p>
  <p v-else-if="!pagination" class="note">
    Enter your phone to see your orders.
  </p>
  <p v-else-if="orders.length === 0" class="note">No orders found.</p>

  <div v-else>
    <div class="rows">
      <RouterLink
        v-for="order in orders"
        :key="order._id"
        :to="`/orders/${order._id}`"
        class="row group"
      >
        <div class="mr-auto min-w-0">
          <h2 class="text-lg group-hover:text-brand">
            {{ order.restaurant?.name || 'Deleted restaurant' }}
          </h2>
          <p>
            {{ order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ') }}
          </p>
          <p class="text-sm text-muted">
            {{ new Date(order.createdAt).toLocaleString() }}
          </p>
        </div>
        <span class="badge" :class="`status-${order.status}`">
          {{ order.status }}
        </span>
        <span class="w-20 text-right text-lg font-bold">
          ${{ order.total.toFixed(2) }}
        </span>
      </RouterLink>
    </div>

    <div class="pager">
      <button
        :disabled="!pagination.hasPrevPage"
        class="btn btn-outline"
        @click="changePage(-1)"
      >
        Previous
      </button>
      <span>Page {{ pagination.page }} of {{ pagination.totalPages }}</span>
      <button
        :disabled="!pagination.hasNextPage"
        class="btn btn-outline"
        @click="changePage(1)"
      >
        Next
      </button>
    </div>
  </div>
</template>
