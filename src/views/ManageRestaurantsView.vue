<script>
import CategoryIcon from '@/components/CategoryIcon.vue';
import {
  getRestaurants,
  getRestaurant,
  createRestaurant,
  replaceRestaurant,
  deleteRestaurant,
} from '@/services/restaurantService';

function emptyForm() {
  return { name: '', category: '', address: '', phone: '', isOpen: true };
}

export default {
  components: { CategoryIcon },

  data() {
    return {
      restaurants: [],
      pagination: null,
      search: '',
      page: 1,
      loading: false,
      error: '',
      timer: null,

      showForm: false,
      editingId: null,
      form: emptyForm(),
      formError: '',
      saving: false,
      categories: ['khmer', 'chinese', 'fast-food', 'drinks', 'other'],
    };
  },

  created() {
    this.loadRestaurants();
  },

  beforeUnmount() {
    clearTimeout(this.timer);
  },

  methods: {
    async loadRestaurants() {
      this.loading = true;
      this.error = '';
      try {
        const result = await getRestaurants({
          search: this.search,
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

    searchLater() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.page = 1;
        this.loadRestaurants();
      }, 300);
    },

    changePage(step) {
      this.page = this.page + step;
      this.loadRestaurants();
    },

    openNew() {
      this.editingId = null;
      this.form = emptyForm();
      this.formError = '';
      this.showForm = true;
    },

    async openEdit(id) {
      this.error = '';
      try {
        const result = await getRestaurant(id);
        const { name, category, address, phone, isOpen } = result.data;
        this.form = { name, category, address, phone: phone || '', isOpen };
        this.editingId = id;
        this.formError = '';
        this.showForm = true;
      } catch (err) {
        this.error = err.message;
      }
    },

    async save() {
      if (this.saving) return;
      this.saving = true;
      this.formError = '';
      try {
        if (this.editingId) {
          await replaceRestaurant(this.editingId, this.form);
        } else {
          await createRestaurant(this.form);
        }
        this.showForm = false;
        await this.loadRestaurants();
      } catch (err) {
        this.formError = err.message;
      } finally {
        this.saving = false;
      }
    },

    async remove(restaurant) {
      if (!confirm(`Delete ${restaurant.name}?`)) return;
      try {
        await deleteRestaurant(restaurant._id);
      } catch (err) {
        alert(err.message);
        return;
      }
      if (this.restaurants.length === 1 && this.page > 1) {
        this.page = this.page - 1;
      }
      this.loadRestaurants();
    },
  },
};
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-4">
    <h1>Manage restaurants</h1>
    <button class="btn btn-primary" @click="openNew">New restaurant</button>
  </div>

  <input
    v-model="search"
    type="search"
    placeholder="Search by name"
    aria-label="Search restaurants by name"
    class="field my-6 max-w-sm"
    @input="searchLater"
  />

  <form
    v-if="showForm"
    class="panel mb-6 grid gap-4 sm:grid-cols-2"
    @submit.prevent="save"
  >
    <h2 class="sm:col-span-2">
      {{ editingId ? 'Edit restaurant' : 'New restaurant' }}
    </h2>

    <label class="label">
      Name
      <input v-model="form.name" class="field" />
    </label>
    <label class="label">
      Category
      <select v-model="form.category" class="field capitalize">
        <option value="" disabled>Choose a category</option>
        <option v-for="item in categories" :key="item" :value="item">
          {{ item }}
        </option>
      </select>
    </label>
    <label class="label">
      Address
      <input v-model="form.address" class="field" />
    </label>
    <label class="label">
      Phone
      <input v-model="form.phone" type="tel" class="field" />
    </label>
    <label class="check">
      <input v-model="form.isOpen" type="checkbox" /> Open
    </label>

    <p v-if="formError" class="error sm:col-span-2" role="alert">
      {{ formError }}
    </p>

    <div class="flex gap-2 sm:col-span-2">
      <button :disabled="saving" class="btn btn-primary">
        {{ saving ? 'Saving...' : 'Save' }}
      </button>
      <button type="button" class="btn btn-outline" @click="showForm = false">
        Close
      </button>
    </div>
  </form>

  <p v-if="loading" class="note" role="status">Loading...</p>
  <p v-else-if="error" class="error" role="alert">{{ error }}</p>
  <p v-else-if="restaurants.length === 0" class="note">
    No restaurants found.
  </p>

  <div v-else>
    <div class="rows">
      <div v-for="restaurant in restaurants" :key="restaurant._id" class="row">
        <CategoryIcon
          :category="restaurant.category"
          class="size-7 text-muted"
        />
        <div class="mr-auto">
          <p class="font-semibold">{{ restaurant.name }}</p>
          <p class="text-sm text-muted first-letter:uppercase">
            {{ restaurant.category }}
          </p>
        </div>
        <span
          class="badge"
          :class="restaurant.isOpen ? 'badge-good' : 'badge-off'"
        >
          {{ restaurant.isOpen ? 'Open' : 'Closed' }}
        </span>
        <div class="flex gap-2">
          <RouterLink
            :to="`/staff/restaurants/${restaurant._id}/menu`"
            class="btn btn-outline btn-small"
          >
            Menu
          </RouterLink>
          <button
            class="btn btn-outline btn-small"
            @click="openEdit(restaurant._id)"
          >
            Edit
          </button>
          <button class="btn btn-danger btn-small" @click="remove(restaurant)">
            Delete
          </button>
        </div>
      </div>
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
