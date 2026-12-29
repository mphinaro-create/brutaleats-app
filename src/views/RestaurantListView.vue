<script>
import CategoryIcon from '@/components/CategoryIcon.vue';
import { getRestaurants } from "@/services/restaurantService";

export default {
  components: { CategoryIcon },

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
      categories: {
        "": "All",
        khmer: "Khmer",
        chinese: "Chinese",
        "fast-food": "Fast food",
        drinks: "Drinks",
        other: "Other",
      },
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

    chooseCategory(value) {
      this.category = value;
      this.applyFilters();
    },

    changePage(step) {
      this.page = this.page + step;
      this.updateUrl();
    },
  },
};
</script>

<template>
  <section
    class="krama krama-khmer flex items-center rounded-2xl p-4 sm:p-10"
  >
    <div class="max-w-xl rounded-xl bg-white p-5 sm:p-8">
      <h1 class="sm:text-4xl">Your favourite food, brought to your door</h1>
      <p class="mt-2 text-muted">
        Choose a restaurant in Phnom Penh, order, and follow your food until it
        arrives.
      </p>
      <form class="mt-5 flex gap-2" @submit.prevent="applyFilters">
        <input
          v-model="search"
          type="search"
          placeholder="Restaurant name"
          aria-label="Search restaurants by name"
          class="field"
          @input="searchLater"
        />
        <button :disabled="loading" class="btn btn-primary">Search</button>
      </form>
    </div>
    <div class="mx-auto hidden rounded-full bg-white p-10 lg:block">
      <img src="/favicon.svg" alt="" class="size-36" />
    </div>
  </section>

  <div class="mt-8 mb-5 flex flex-wrap items-center justify-between gap-4">
    <div class="flex flex-wrap gap-2" role="group" aria-label="Category">
      <button
        v-for="(name, value) in categories"
        :key="value"
        :disabled="loading"
        :aria-pressed="category === value"
        class="btn btn-small border"
        :class="
          category === value
            ? 'border-ink bg-ink text-white'
            : 'border-line hover:border-ink'
        "
        @click="chooseCategory(value)"
      >
        <CategoryIcon v-if="value" :category="value" class="size-5" />
        {{ name }}
      </button>
    </div>

    <label class="flex items-center gap-2 text-sm font-semibold">
      Sort
      <select
        v-model="sort"
        :disabled="loading"
        class="field w-auto"
        @change="applyFilters"
      >
        <option value="">Newest</option>
        <option value="-rating">Highest rating</option>
        <option value="rating">Lowest rating</option>
        <option value="name">Name A-Z</option>
      </select>
    </label>
  </div>

  <p v-if="loading" class="note" role="status">
    Loading restaurants. The first visit can take about a minute.
  </p>
  <p v-else-if="error" class="error" role="alert">{{ error }}</p>
  <p v-else-if="restaurants.length === 0" class="note">
    No restaurants found. Try another name or category.
  </p>

  <div v-else>
    <div class="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      <RouterLink
        v-for="restaurant in restaurants"
        :key="restaurant._id"
        :to="`/restaurants/${restaurant._id}`"
        class="group"
      >
        <div
          class="krama flex h-36 items-end justify-between rounded-xl p-3"
          :class="[
            `krama-${restaurant.category}`,
            { grayscale: !restaurant.isOpen },
          ]"
        >
          <span class="rounded-lg bg-white p-2.5">
            <CategoryIcon :category="restaurant.category" class="size-8" />
          </span>
          <span v-if="!restaurant.isOpen" class="badge bg-white">Closed</span>
        </div>
        <div class="mt-3 flex items-start justify-between gap-3">
          <h2 class="text-lg group-hover:text-brand">{{ restaurant.name }}</h2>
          <span class="font-semibold whitespace-nowrap">
            <span v-if="restaurant.rating" class="text-turmeric" aria-hidden="true">
              ★
            </span>
            {{ restaurant.rating || 'New' }}
          </span>
        </div>
        <p class="text-sm text-muted">{{ restaurant.address }}</p>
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
