<script>
import CategoryIcon from '@/components/CategoryIcon.vue';
import { getRestaurant } from '@/services/restaurantService';
import { getMenuItems } from '@/services/menuItemService';
import { getReviews, createReview } from '@/services/reviewService';
import { useCartStore } from '@/stores/cart';

function emptyReview() {
  return { customerName: '', rating: '', comment: '' };
}

export default {
  components: { CategoryIcon },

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
  <p v-if="loading" class="note" role="status">Loading...</p>
  <p v-else-if="error" class="error" role="alert">{{ error }}</p>

  <div v-else>
    <div
      class="krama flex h-32 items-end rounded-2xl p-4 sm:h-44 sm:p-6"
      :class="[
        `krama-${restaurant.category}`,
        { grayscale: !restaurant.isOpen },
      ]"
    >
      <span class="rounded-xl bg-white p-3">
        <CategoryIcon
          :category="restaurant.category"
          class="size-10 sm:size-12"
        />
      </span>
    </div>

    <div class="mt-5 flex flex-wrap items-center gap-3">
      <h1>{{ restaurant.name }}</h1>
      <span
        class="badge"
        :class="restaurant.isOpen ? 'badge-good' : 'badge-off'"
      >
        {{ restaurant.isOpen ? 'Open' : 'Closed' }}
      </span>
    </div>
    <div class="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-muted">
      <span class="font-semibold text-ink">
        <span v-if="restaurant.rating" class="text-turmeric" aria-hidden="true">
          ★
        </span>
        {{ restaurant.rating || 'New' }}
      </span>
      <span>{{ restaurant.address }}</span>
      <span v-if="restaurant.phone">{{ restaurant.phone }}</span>
    </div>

    <p v-if="!restaurant.isOpen" class="error mt-5">
      This restaurant is closed. You cannot order now.
    </p>

    <section class="mt-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h2 class="text-2xl">Menu</h2>
        <form
          class="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto"
          @submit.prevent="loadMenu"
        >
          <input
            v-model="minPrice"
            type="number"
            min="0"
            step="any"
            placeholder="Min price"
            aria-label="Min price"
            class="field sm:w-28"
          />
          <input
            v-model="maxPrice"
            type="number"
            min="0"
            step="any"
            placeholder="Max price"
            aria-label="Max price"
            class="field sm:w-28"
          />
          <select v-model="sort" aria-label="Sort menu" class="field sm:w-auto">
            <option value="">Newest</option>
            <option value="price">Cheapest first</option>
            <option value="-price">Most expensive first</option>
          </select>
          <button :disabled="menuLoading" class="btn btn-outline">
            Filter
          </button>
        </form>
      </div>

      <p v-if="menuLoading" class="note" role="status">Loading menu...</p>
      <p v-else-if="menuError" class="error mt-4" role="alert">
        {{ menuError }}
      </p>
      <p v-else-if="menuItems.length === 0" class="note">
        No menu items found.
      </p>

      <div v-else class="mt-4 grid gap-x-12 md:grid-cols-2">
        <div
          v-for="item in menuItems"
          :key="item._id"
          class="flex items-center gap-4 border-t border-line py-4"
        >
          <div class="mr-auto min-w-0">
            <h3 class="font-semibold">{{ item.name }}</h3>
            <p v-if="item.description" class="text-sm text-muted">
              {{ item.description }}
            </p>
            <p class="mt-1 font-semibold">${{ item.price.toFixed(2) }}</p>
          </div>
          <span v-if="!item.isAvailable" class="badge badge-off shrink-0">
            Sold out
          </span>
          <button
            v-else-if="restaurant.isOpen"
            class="btn btn-outline shrink-0"
            :aria-label="`Add ${item.name} to cart`"
            @click="cart.add(restaurant, item)"
          >
            Add
          </button>
        </div>
      </div>
    </section>

    <section class="mt-12 grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div>
        <div class="flex flex-wrap items-center justify-between gap-4">
          <h2 class="text-2xl">Reviews</h2>
          <div class="flex gap-2">
            <select
              v-model="stars"
              :disabled="reviewLoading"
              aria-label="Filter reviews by stars"
              class="field w-auto"
              @change="applyReviewFilter"
            >
              <option value="">All stars</option>
              <option v-for="n in 5" :key="n" :value="n">★ {{ n }}</option>
            </select>
            <select
              v-model="reviewSort"
              :disabled="reviewLoading"
              aria-label="Sort reviews"
              class="field w-auto"
              @change="applyReviewFilter"
            >
              <option value="">Newest</option>
              <option value="-rating">Best first</option>
              <option value="rating">Worst first</option>
            </select>
          </div>
        </div>

        <p v-if="reviewLoading" class="note" role="status">
          Loading reviews...
        </p>
        <p v-else-if="reviewError" class="error mt-4" role="alert">
          {{ reviewError }}
        </p>
        <p v-else-if="reviews.length === 0" class="note">No reviews found.</p>

        <div v-else class="mt-4">
          <div class="rows">
            <div v-for="review in reviews" :key="review._id" class="row">
              <div class="mr-auto min-w-0 flex-1">
                <p class="font-semibold">
                  {{ review.customerName }}
                  <span
                    class="ml-2 text-turmeric"
                    role="img"
                    :aria-label="`${review.rating} of 5 stars`"
                    >{{ '★'.repeat(review.rating)
                    }}<span class="text-line">{{
                      '★'.repeat(5 - review.rating)
                    }}</span></span
                  >
                </p>
                <p v-if="review.comment" class="break-words text-muted">
                  {{ review.comment }}
                </p>
              </div>
              <RouterLink
                :to="`/reviews/${review._id}/edit`"
                class="btn btn-outline btn-small"
              >
                Edit
              </RouterLink>
            </div>
          </div>

          <div class="pager">
            <button
              :disabled="!reviewPagination.hasPrevPage"
              class="btn btn-outline"
              @click="changeReviewPage(-1)"
            >
              Previous
            </button>
            <span>
              Page {{ reviewPagination.page }} of
              {{ reviewPagination.totalPages }}
            </span>
            <button
              :disabled="!reviewPagination.hasNextPage"
              class="btn btn-outline"
              @click="changeReviewPage(1)"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <form
        class="panel grid gap-4 self-start"
        @submit.prevent="sendReview"
      >
        <h2>Write a review</h2>
        <label class="label">
          Your name
          <input v-model="reviewForm.customerName" class="field" />
        </label>
        <label class="label">
          Rating
          <select v-model="reviewForm.rating" class="field">
            <option value="" disabled>Choose 1 to 5 stars</option>
            <option v-for="n in 5" :key="n" :value="n">★ {{ n }}</option>
          </select>
        </label>
        <label class="label">
          Comment
          <textarea
            v-model="reviewForm.comment"
            rows="3"
            class="field"
          ></textarea>
        </label>

        <p v-if="sendError" class="error" role="alert">{{ sendError }}</p>

        <button :disabled="sending" class="btn btn-primary">
          {{ sending ? 'Sending...' : 'Send review' }}
        </button>
      </form>
    </section>

    <RouterLink
      v-if="cart.items.length > 0"
      to="/cart"
      class="btn btn-primary sticky bottom-4 z-10 mx-auto mt-8 flex max-w-md justify-between py-3.5 shadow-lg shadow-ink/25"
    >
      <span>Go to cart ({{ cart.count }})</span>
      <span>${{ cart.total.toFixed(2) }}</span>
    </RouterLink>
  </div>
</template>
