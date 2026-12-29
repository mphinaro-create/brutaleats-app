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
  <p v-if="loading" class="note" role="status">Loading...</p>
  <p v-else-if="error" class="error" role="alert">{{ error }}</p>

  <div v-else class="mx-auto max-w-xl">
    <h1>Review for {{ review.restaurant.name }}</h1>
    <p class="mt-1 text-muted">By {{ review.customerName }}</p>

    <form class="panel mt-6 grid gap-4" @submit.prevent="save">
      <label class="label">
        Rating
        <select v-model="form.rating" class="field">
          <option v-for="n in 5" :key="n" :value="n">★ {{ n }}</option>
        </select>
      </label>
      <label class="label">
        Comment
        <textarea v-model="form.comment" rows="4" class="field"></textarea>
      </label>

      <p v-if="formError" class="error" role="alert">{{ formError }}</p>

      <div class="flex flex-wrap justify-between gap-2">
        <button :disabled="saving" class="btn btn-primary">Save</button>
        <button
          type="button"
          :disabled="saving"
          class="btn btn-danger"
          @click="remove"
        >
          Delete review
        </button>
      </div>
    </form>
  </div>
</template>
