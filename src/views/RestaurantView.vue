<!-- TODO: build this screen. Use the Options API or the Composition API. -->
<script>
import { getRestaurant } from '@/services/restaurantService';
import { getMenuItems } from '@/services/menuItemService';
import { useCartStore } from '@/stores/cart';
export default {
  data() {
    return {
      cart: useCartStore(),
      restaurant: null,
      loading: true,
      error: '',
      menuItems: [],
      menuLoading: false,
      menuError: '',
      minPrice: '',
      maxPrice: '',
      sort: '',
    };
  },

  created() {
    this.loadRestaurant();
    this.loadMenu();
  },

  methods: {
    async loadRestaurant() {
      try {
        const result = await getRestaurant(this.$route.params.id);
        this.restaurant = result.data;
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
    async loadMenu() {
      this.menuLoading = true;
      this.menuError = '';
      try {
        const result = await getMenuItems({
          restaurant: this.$route.params.id,
          minPrice: this.minPrice,
          maxPrice: this.maxPrice,
          sort: this.sort,
          limit: 100,
        });
        this.menuItems = result.data;
      } catch (err) {
        this.menuError = err.message;
      } finally {
        this.menuLoading = false;
      }
    },
  },
};
</script>
<template>
  <p v-if="loading">Loading...</p>
  <p v-else-if="error" class="font-bold text-red-600">{{ error }}</p>

  <div v-else>
    <h1 class="text-2xl font-bold">{{ restaurant.name }}</h1>
    <p>
      {{ restaurant.category }} · ⭐ {{ restaurant.rating }} ·
      {{ restaurant.isOpen ? 'Open' : 'Closed' }}
    </p>
    <p>{{ restaurant.address }}</p>
    <p v-if="restaurant.phone">Phone: {{ restaurant.phone }}</p>
    <h2 class="mt-6 text-xl font-bold">Menu</h2>
    <RouterLink v-if="cart.items.length > 0" to="/cart" class="underline">
      Go to cart (${{ cart.total.toFixed(2) }})
    </RouterLink>
    <p v-if="!restaurant.isOpen" class="font-bold text-red-600">
      This restaurant is closed. You cannot order now.
    </p>

    <form class="my-4 flex flex-wrap gap-2" @submit.prevent="loadMenu">
      <input
        v-model="minPrice"
        type="number"
        min="0"
        step="any"
        placeholder="Min price"
        class="border-2 border-black p-2"
      />
      <input
        v-model="maxPrice"
        type="number"
        min="0"
        step="any"
        placeholder="Max price"
        class="border-2 border-black p-2"
      />
      <select v-model="sort" class="border-2 border-black p-2">
        <option value="">Newest</option>
        <option value="price">Cheapest first</option>
        <option value="-price">Most expensive first</option>
      </select>
      <button
        :disabled="menuLoading"
        class="bg-black px-4 py-2 font-bold text-white disabled:opacity-40"
      >
        Filter
      </button>
    </form>

    <p v-if="menuLoading">Loading menu...</p>
    <p v-else-if="menuError" class="font-bold text-red-600">{{ menuError }}</p>
    <p v-else-if="menuItems.length === 0">No menu items found.</p>

    <div v-else class="grid gap-4 sm:grid-cols-2">
      <div
        v-for="item in menuItems"
        :key="item._id"
        class="border-2 border-black p-4"
      >
        <h3 class="font-bold">{{ item.name }}</h3>
        <p v-if="item.description">{{ item.description }}</p>
        <p>${{ item.price.toFixed(2) }}</p>
        <p v-if="!item.isAvailable" class="font-bold text-red-600">Sold out</p>
        <button
          v-else-if="restaurant.isOpen"
          class="mt-2 bg-black px-4 py-2 font-bold text-white"
          @click="cart.add(restaurant, item)"
        >
          Add
        </button>
      </div>
    </div>
  </div>
</template>
