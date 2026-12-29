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
  <h1 class="text-2xl font-bold">My orders</h1>

  <form class="my-4 flex flex-wrap gap-2" @submit.prevent="findOrders">
    <input
      v-model="phone"
      placeholder="Your phone"
      class="border-2 border-black p-2"
    />
    <select
      v-model="status"
      :disabled="loading"
      class="border-2 border-black p-2"
      @change="findOrders"
    >
      <option value="">All statuses</option>
      <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
    </select>
    <button
      :disabled="loading"
      class="bg-black px-4 py-2 font-bold text-white disabled:opacity-40"
    >
      Find
    </button>
  </form>

  <p v-if="loading">Loading...</p>
  <p v-else-if="error" class="font-bold text-red-600">{{ error }}</p>
  <p v-else-if="!pagination">Enter your phone to see your orders.</p>
  <p v-else-if="orders.length === 0">No orders found.</p>

  <div v-else>
    <div class="grid gap-4">
      <RouterLink
        v-for="order in orders"
        :key="order._id"
        :to="`/orders/${order._id}`"
        class="border-2 border-black p-4"
      >
        <h2 class="text-xl font-bold">
          {{ order.restaurant?.name || 'Deleted restaurant' }}
        </h2>
        <p>{{ new Date(order.createdAt).toLocaleString() }}</p>
        <p>
          {{ order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ') }}
        </p>
        <p class="font-bold">
          ${{ order.total.toFixed(2) }} · {{ order.status }}
        </p>
      </RouterLink>
    </div>

    <div class="mt-4 flex items-center gap-4">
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
