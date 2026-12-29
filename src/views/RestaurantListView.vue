<!-- TODO: build this screen. Use the Options API or the Composition API. -->
<script>
import { getRestaurants } from "@/services/restaurantService";

export default {
  data() {
    return {
      restaurants: [],
      pagination: null,
      search: "",
      category: "",
      sort: "",
      page: 1,
      loading: false,
      error: "",
      timer: null,
    };
  },

  created() {
    this.loadFromUrl();
  },

  beforeUnmount() {
    clearTimeout(this.timer);
  },

  watch: {
    "$route.query"() {
      this.loadFromUrl();
    },
  },
  methods: {
    loadFromUrl() {
      const query = this.$route.query;
      this.search = query.search || "";
      this.category = query.category || "";
      this.sort = query.sort || "";
      this.page = Number(query.page) || 1;
      this.loadRestaurants();
    },

    updateUrl() {
      const query = {};
      if (this.search) query.search = this.search;
      if (this.category) query.category = this.category;
      if (this.sort) query.sort = this.sort;
      if (this.page > 1) query.page = this.page;
      this.$router.push({ query });
    },

    searchLater() {
      clearTimeout(this.timer);
      this.timer = setTimeout(this.applyFilters, 300);
    },
    async loadRestaurants() {
      this.loading = true;
      this.error = "";

      try {
        const result = await getRestaurants({
          search: this.search,
          category: this.category,
          sort: this.sort,
          page: this.page,
        });
        this.restaurants = result.data;
        this.pagination = result.pagination;
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },

    applyFilters() {
      clearTimeout(this.timer);
      this.page = 1;
      this.updateUrl();
    },

    changePage(step) {
      this.page = this.page + step;
      this.updateUrl();
    },
  },
};
</script>

<template>
  <h1 class="text-2xl font-bold">Restaurants List</h1>

  <form class="my-4 flex flex-wrap gap-2" @submit.prevent="applyFilters">
    <input
      v-model="search"
      placeholder="Search by name"
      class="border-2 border-black p-2"
      @input="searchLater"
    />

    <select
      v-model="category"
      :disabled="loading"
      class="border-2 border-black p-2"
      @change="applyFilters"
    >
      <option value="">All categories</option>
      <option value="khmer">Khmer</option>
      <option value="chinese">Chinese</option>
      <option value="fast-food">Fast food</option>
      <option value="drinks">Drinks</option>
      <option value="other">Other</option>
    </select>

    <select
      v-model="sort"
      :disabled="loading"
      class="border-2 border-black p-2"
      @change="applyFilters"
    >
      <option value="">Newest</option>
      <option value="-rating">Highest rating</option>
      <option value="rating">Lowest rating</option>
      <option value="name">Name A-Z</option>
    </select>

    <button :disabled="loading" class="bg-black px-4 py-2 font-bold text-white">
      Search
    </button>
  </form>

  <p v-if="loading">Loading...</p>
  <p v-else-if="error" class="font-bold text-red-600">{{ error }}</p>
  <p v-else-if="restaurants.length === 0">No restaurants found.</p>

  <div v-else>
    <div class="grid gap-4 sm:grid-cols-2">
      <RouterLink
        v-for="restaurant in restaurants"
        :key="restaurant._id"
        :to="`/restaurants/${restaurant._id}`"
        class="border-2 border-black p-4"
      >
        <h2 class="text-xl font-bold">{{ restaurant.name }}</h2>
        <p>{{ restaurant.category }} · ⭐ {{ restaurant.rating }}</p>
        <p>{{ restaurant.address }}</p>
        <p class="font-bold">{{ restaurant.isOpen ? "Open" : "Closed" }}</p>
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
