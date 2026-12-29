<script>
import { getRestaurant } from '@/services/restaurantService';
import { getMenuItems } from '@/services/menuItemService';
import { getReviews, createReview } from '@/services/reviewService';
import { useCartStore } from '@/stores/cart';

function emptyReview() {
  return { customerName: '', rating: '', comment: '' };
}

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

      reviews: [],
      reviewPagination: null,
      reviewLoading: false,
      reviewError: '',
      stars: '',
      reviewSort: '',
      reviewPage: 1,

      reviewForm: emptyReview(),
      sendError: '',
      sending: false,
    };
  },

  created() {
    this.loadRestaurant();
    this.loadMenu();
    this.loadReviews();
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

    async loadReviews() {
      this.reviewLoading = true;
      this.reviewError = '';
      try {
        const result = await getReviews(this.$route.params.id, {
          rating: this.stars,
          sort: this.reviewSort,
          page: this.reviewPage,
        });
        this.reviews = result.data;
        this.reviewPagination = result.pagination;
      } catch (err) {
        this.reviewError = err.message;
      } finally {
        this.reviewLoading = false;
      }
    },

    applyReviewFilter() {
      this.reviewPage = 1;
      this.loadReviews();
    },

    changeReviewPage(step) {
      this.reviewPage = this.reviewPage + step;
      this.loadReviews();
    },

    async sendReview() {
      if (this.sending) return;
      this.sending = true;
      this.sendError = '';
      try {
        await createReview(this.$route.params.id, this.reviewForm);
        this.reviewForm = emptyReview();
        // show the newest reviews first, so the new review is on the screen
        this.stars = '';
        this.reviewSort = '';
        this.reviewPage = 1;
        // the server changed the rating, so load the restaurant again too
        await Promise.all([this.loadReviews(), this.loadRestaurant()]);
      } catch (err) {
        this.sendError = err.message;
      } finally {
        this.sending = false;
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

    <h2 class="mt-6 text-xl font-bold">Reviews</h2>
    <div class="my-4 flex flex-wrap gap-2">
      <select
        v-model="stars"
        :disabled="reviewLoading"
        class="border-2 border-black p-2"
        @change="applyReviewFilter"
      >
        <option value="">All stars</option>
        <option v-for="n in 5" :key="n" :value="n">★ {{ n }}</option>
      </select>
      <select
        v-model="reviewSort"
        :disabled="reviewLoading"
        class="border-2 border-black p-2"
        @change="applyReviewFilter"
      >
        <option value="">Newest</option>
        <option value="-rating">Best first</option>
        <option value="rating">Worst first</option>
      </select>
    </div>

    <p v-if="reviewLoading">Loading reviews...</p>
    <p v-else-if="reviewError" class="font-bold text-red-600">
      {{ reviewError }}
    </p>
    <p v-else-if="reviews.length === 0">No reviews found.</p>

    <div v-else>
      <div
        v-for="review in reviews"
        :key="review._id"
        class="flex flex-wrap items-center gap-2 border-b-2 border-black py-2"
      >
        <span class="mr-auto">
          <b>{{ review.customerName }}</b> ★{{ review.rating }}
          <template v-if="review.comment">: {{ review.comment }}</template>
        </span>
        <RouterLink
          :to="`/reviews/${review._id}/edit`"
          class="border-2 border-black px-3 py-1"
        >
          Edit
        </RouterLink>
      </div>

      <div class="mt-4 flex items-center gap-4">
        <button
          :disabled="!reviewPagination.hasPrevPage"
          class="border-2 border-black px-4 py-2 disabled:opacity-40"
          @click="changeReviewPage(-1)"
        >
          Previous
        </button>
        <span>
          Page {{ reviewPagination.page }} / {{ reviewPagination.totalPages }}
        </span>
        <button
          :disabled="!reviewPagination.hasNextPage"
          class="border-2 border-black px-4 py-2 disabled:opacity-40"
          @click="changeReviewPage(1)"
        >
          Next
        </button>
      </div>
    </div>

    <form
      class="my-6 grid gap-2 border-2 border-black p-4"
      @submit.prevent="sendReview"
    >
      <h2 class="text-xl font-bold">Write a review</h2>
      <input
        v-model="reviewForm.customerName"
        placeholder="Your name"
        class="border-2 border-black p-2"
      />
      <select v-model="reviewForm.rating" class="border-2 border-black p-2">
        <option value="" disabled>★ 1–5</option>
        <option v-for="n in 5" :key="n" :value="n">★ {{ n }}</option>
      </select>
      <textarea
        v-model="reviewForm.comment"
        placeholder="Comment"
        class="border-2 border-black p-2"
      ></textarea>

      <p v-if="sendError" class="font-bold text-red-600">{{ sendError }}</p>

      <button
        :disabled="sending"
        class="bg-black px-4 py-2 font-bold text-white disabled:opacity-40"
      >
        {{ sending ? 'Sending...' : 'Send' }}
      </button>
    </form>
  </div>
</template>
