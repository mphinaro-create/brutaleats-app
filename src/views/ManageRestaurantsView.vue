<!-- TODO: build this screen. Use the Options API or the Composition API. -->
<script>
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
  <h1 class="text-2xl font-bold">Manage restaurants</h1>

  <div class="my-4 flex flex-wrap gap-2">
    <input
      v-model="search"
      placeholder="Search by name"
      class="border-2 border-black p-2"
      @input="searchLater"
    />
    <button class="bg-black px-4 py-2 font-bold text-white" @click="openNew">
      + New restaurant
    </button>
  </div>

  <form
    v-if="showForm"
    class="mb-4 grid gap-2 border-2 border-black p-4"
    @submit.prevent="save"
  >
    <h2 class="text-xl font-bold">
      {{ editingId ? 'Edit restaurant' : 'New restaurant' }}
    </h2>

    <input
      v-model="form.name"
      placeholder="Name"
      class="border-2 border-black p-2"
    />
    <select v-model="form.category" class="border-2 border-black p-2">
      <option value="" disabled>Choose a category</option>
      <option v-for="item in categories" :key="item" :value="item">
        {{ item }}
      </option>
    </select>
    <input
      v-model="form.address"
      placeholder="Address"
      class="border-2 border-black p-2"
    />
    <input
      v-model="form.phone"
      placeholder="Phone"
      class="border-2 border-black p-2"
    />
    <label><input v-model="form.isOpen" type="checkbox" /> Open</label>

    <p v-if="formError" class="font-bold text-red-600">{{ formError }}</p>

    <div class="flex gap-2">
      <button
        :disabled="saving"
        class="bg-black px-4 py-2 font-bold text-white disabled:opacity-40"
      >
        {{ saving ? 'Saving...' : 'Save' }}
      </button>
      <button
        type="button"
        class="border-2 border-black px-4 py-2"
        @click="showForm = false"
      >
        Close
      </button>
    </div>
  </form>

  <p v-if="loading">Loading...</p>
  <p v-else-if="error" class="font-bold text-red-600">{{ error }}</p>
  <p v-else-if="restaurants.length === 0">No restaurants found.</p>

  <div v-else>
    <div
      v-for="restaurant in restaurants"
      :key="restaurant._id"
      class="flex flex-wrap items-center gap-2 border-b-2 border-black py-2"
    >
      <span class="mr-auto">
        <b>{{ restaurant.name }}</b> · {{ restaurant.category }} ·
        {{ restaurant.isOpen ? 'Open' : 'Closed' }}
      </span>
      <RouterLink
        :to="`/staff/restaurants/${restaurant._id}/menu`"
        class="border-2 border-black px-3 py-1"
      >
        Menu
      </RouterLink>
      <button
        class="border-2 border-black px-3 py-1"
        @click="openEdit(restaurant._id)"
      >
        Edit
      </button>
      <button
        class="border-2 border-black px-3 py-1"
        @click="remove(restaurant)"
      >
        Delete
      </button>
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
