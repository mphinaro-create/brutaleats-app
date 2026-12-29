<script>
import {
  getReview,
  updateReview,
  deleteReview,
} from '@/services/reviewService';

export default {
  data() {
    return {
      review: null,
      loading: true,
      error: '',

      form: { rating: '', comment: '' },
      formError: '',
      saving: false,
    };
  },

  created() {
    this.loadReview();
  },

  methods: {
    async loadReview() {
      try {
        const result = await getReview(this.$route.params.id);
        this.review = result.data;
        this.form = {
          rating: result.data.rating,
          comment: result.data.comment || '',
        };
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },

    goBack() {
      this.$router.push(`/restaurants/${this.review.restaurant._id}`);
    },

    async save() {
      if (this.saving) return;
      this.saving = true;
      this.formError = '';
      try {
        await updateReview(this.review._id, this.form);
        this.goBack();
      } catch (err) {
        this.formError = err.message;
      } finally {
        this.saving = false;
      }
    },

    async remove() {
      if (this.saving) return;
      if (!confirm('Delete this review?')) return;
      this.saving = true;
      this.formError = '';
      try {
        await deleteReview(this.review._id);
        this.goBack();
      } catch (err) {
        this.formError = err.message;
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>

<template>
  <p v-if="loading">Loading...</p>
  <p v-else-if="error" class="font-bold text-red-600">{{ error }}</p>

  <div v-else>
    <h1 class="text-2xl font-bold">Review for {{ review.restaurant.name }}</h1>
    <p>By {{ review.customerName }}</p>

    <form
      class="my-4 grid gap-2 border-2 border-black p-4"
      @submit.prevent="save"
    >
      <label class="font-bold" for="rating">Rating</label>
      <select
        id="rating"
        v-model="form.rating"
        class="border-2 border-black p-2"
      >
        <option v-for="n in 5" :key="n" :value="n">★ {{ n }}</option>
      </select>

      <label class="font-bold" for="comment">Comment</label>
      <textarea
        id="comment"
        v-model="form.comment"
        class="border-2 border-black p-2"
      ></textarea>

      <p v-if="formError" class="font-bold text-red-600">{{ formError }}</p>

      <div class="flex gap-2">
        <button
          :disabled="saving"
          class="bg-black px-4 py-2 font-bold text-white disabled:opacity-40"
        >
          Save
        </button>
        <button
          type="button"
          :disabled="saving"
          class="border-2 border-black px-4 py-2 disabled:opacity-40"
          @click="remove"
        >
          Delete review
        </button>
      </div>
    </form>
  </div>
</template>
