<script>
import {
  getOrders,
  updateOrderStatus,
  deleteOrder,
  assignDriver,
} from '@/services/orderService';
import { getDrivers } from '@/services/driverService';
import { getRestaurants } from '@/services/restaurantService';

const NEXT_STATUSES = {
  pending: ['preparing', 'cancelled'],
  preparing: ['delivered'],
  delivered: [],
  cancelled: [],
};

// the text on the button for each new status
const ACTION_NAMES = {
  preparing: 'Start preparing',
  delivered: 'Mark as delivered',
  cancelled: 'Cancel order',
};

export default {
  data() {
    return {
      orders: [],
      pagination: null,
      status: '',
      restaurant: '',
      restaurants: [],
      restaurantError: '',
      page: 1,
      loading: false,
      error: '',
      saving: false,
      nextStatuses: NEXT_STATUSES,
      actionNames: ACTION_NAMES,

      freeDrivers: [],
      driverError: '',
      chosenDrivers: {},
    };
  },

  created() {
    this.reload();
    this.loadRestaurants();
  },

  methods: {
    async loadRestaurants() {
      try {
        const result = await getRestaurants({ sort: 'name', limit: 100 });
        this.restaurants = result.data;
      } catch (err) {
        this.restaurantError = err.message;
      }
    },

    reload() {
      this.loadOrders();
      this.loadFreeDrivers();
    },

    async loadFreeDrivers() {
      this.driverError = '';
      try {
        const result = await getDrivers({ isAvailable: true, limit: 100 });
        this.freeDrivers = result.data;
      } catch (err) {
        this.driverError = err.message;
      }
    },

    canAssign(order) {
      return ['pending', 'preparing'].includes(order.status) && !order.driver;
    },

    async assign(order) {
      if (this.saving) return;
      this.saving = true;
      try {
        await assignDriver(order._id, this.chosenDrivers[order._id]);
      } catch (err) {
        alert(err.message);
      } finally {
        this.saving = false;
      }
      this.reload();
    },

    async loadOrders() {
      this.loading = true;
      this.error = '';
      try {
        const result = await getOrders({
          status: this.status,
          restaurant: this.restaurant,
          page: this.page,
        });
        if (result.data.length === 0 && this.page > 1) {
          this.page = this.page - 1;
          await this.loadOrders();
          return;
        }
        // one empty choice for each order: { orderId: '' }
        this.chosenDrivers = {};
        for (const order of result.data) {
          this.chosenDrivers[order._id] = '';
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
      this.reload();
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
      this.reload();
    },
  },
};
</script>

<template>
  <h1>Order desk</h1>

  <div class="my-6 flex flex-wrap gap-2">
    <select
      v-model="status"
      :disabled="loading"
      aria-label="Filter by status"
      class="field w-auto capitalize"
      @change="applyFilter"
    >
      <option value="">All orders</option>
      <option v-for="(next, name) in nextStatuses" :key="name" :value="name">
        {{ name }}
      </option>
    </select>
    <select
      v-model="restaurant"
      :disabled="loading"
      aria-label="Filter by restaurant"
      class="field w-auto max-w-full"
      @change="applyFilter"
    >
      <option value="">All restaurants</option>
      <option v-for="r in restaurants" :key="r._id" :value="r._id">
        {{ r.name }}
      </option>
    </select>
  </div>

  <p v-if="restaurantError" class="error mb-4" role="alert">
    {{ restaurantError }}
  </p>
  <p v-if="driverError" class="error mb-4" role="alert">{{ driverError }}</p>

  <p v-if="loading" class="note" role="status">Loading...</p>
  <p v-else-if="error" class="error" role="alert">{{ error }}</p>
  <p v-else-if="orders.length === 0" class="note">No orders found.</p>

  <div v-else>
    <div class="grid gap-4 lg:grid-cols-2">
      <article
        v-for="order in orders"
        :key="order._id"
        class="flex flex-col rounded-xl border border-line p-5"
      >
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-lg">{{ order.customerName }}</h2>
            <p class="text-sm text-muted">{{ order.customerPhone }}</p>
          </div>
          <span class="badge" :class="`status-${order.status}`">
            {{ order.status }}
          </span>
        </div>

        <p class="mt-4 font-semibold">
          {{ order.restaurant?.name || 'Deleted restaurant' }}
        </p>
        <p>
          {{ order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ') }}
        </p>
        <p v-if="order.driver" class="text-muted">
          Driver: {{ order.driver.name }}
        </p>
        <p class="mt-2 mb-4 text-xl font-bold">${{ order.total.toFixed(2) }}</p>

        <div v-if="canAssign(order)" class="mt-auto mb-3 flex gap-2">
          <select
            v-model="chosenDrivers[order._id]"
            :disabled="saving"
            aria-label="Driver for this order"
            class="field py-1.5 text-sm"
          >
            <option value="" disabled>
              {{
                freeDrivers.length > 0 ? 'Choose a driver' : 'No free drivers'
              }}
            </option>
            <option
              v-for="driver in freeDrivers"
              :key="driver._id"
              :value="driver._id"
            >
              {{ driver.name }} ({{ driver.vehicle }})
            </option>
          </select>
          <button
            :disabled="saving || !chosenDrivers[order._id]"
            class="btn btn-outline btn-small"
            @click="assign(order)"
          >
            Assign
          </button>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            v-for="next in nextStatuses[order.status]"
            :key="next"
            :disabled="saving"
            class="btn btn-small"
            :class="next === 'cancelled' ? 'btn-outline' : 'btn-primary'"
            @click="changeStatus(order, next)"
          >
            {{ actionNames[next] }}
          </button>
          <button
            v-if="['pending', 'cancelled'].includes(order.status)"
            :disabled="saving"
            class="btn btn-danger btn-small"
            @click="remove(order)"
          >
            Delete
          </button>
        </div>
      </article>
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
