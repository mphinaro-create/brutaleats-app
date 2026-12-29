<script>
import { getRestaurant } from '@/services/restaurantService';
import {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '@/services/menuItemService';

function emptyForm() {
  return { name: '', description: '', price: '', isAvailable: true };
}

export default {
  data() {
    return {
      restaurant: null,
      menuItems: [],
      loading: true,
      error: '',

      minPrice: '',
      maxPrice: '',
      isAvailable: '',
      sort: '',

      showForm: false,
      editingId: null,
      form: emptyForm(),
      original: null,
      formError: '',
      saving: false,
    };
  },

  created() {
    this.loadMenu();
  },

  methods: {
    async loadMenu() {
      this.loading = true;
      this.error = '';
      try {
        const id = this.$route.params.id;
        const restaurantResult = await getRestaurant(id);
        const menuResult = await getMenuItems({
          restaurant: id,
          minPrice: this.minPrice,
          maxPrice: this.maxPrice,
          isAvailable: this.isAvailable,
          sort: this.sort,
          limit: 100,
        });
        this.restaurant = restaurantResult.data;
        this.menuItems = menuResult.data;
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },

    // the Available box sends only this one field
    async toggleAvailable(item) {
      if (this.saving) return;
      this.saving = true;
      try {
        await updateMenuItem(item._id, { isAvailable: !item.isAvailable });
      } catch (err) {
        alert(err.message);
      } finally {
        this.saving = false;
      }
      this.loadMenu();
    },

    openNew() {
      this.editingId = null;
      this.original = null;
      this.form = emptyForm();
      this.formError = '';
      this.showForm = true;
    },

    async openEdit(id) {
      try {
        const result = await getMenuItem(id);
        const { name, description, price, isAvailable } = result.data;
        this.form = {
          name,
          description: description || '',
          price,
          isAvailable,
        };
        this.original = { ...this.form };
        this.editingId = id;
        this.formError = '';
        this.showForm = true;
      } catch (err) {
        alert(err.message);
      }
    },

    getChanges() {
      const changes = {};
      for (const key in this.form) {
        if (this.form[key] !== this.original[key]) {
          changes[key] = this.form[key];
        }
      }
      return changes;
    },

    async save() {
      if (this.saving) return;
      this.saving = true;
      this.formError = '';
      try {
        if (this.editingId) {
          const changes = this.getChanges();
          if (Object.keys(changes).length > 0) {
            await updateMenuItem(this.editingId, changes);
          }
        } else {
          await createMenuItem({
            ...this.form,
            restaurant: this.$route.params.id,
          });
        }
        this.showForm = false;
        await this.loadMenu();
      } catch (err) {
        this.formError = err.message;
      } finally {
        this.saving = false;
      }
    },

    async remove(item) {
      if (!confirm(`Delete ${item.name}?`)) return;
      try {
        await deleteMenuItem(item._id);
      } catch (err) {
        alert(err.message);
        return;
      }
      this.loadMenu();
    },
  },
};
</script>

<template>
  <p v-if="loading" class="note" role="status">Loading...</p>
  <p v-else-if="error" class="error" role="alert">{{ error }}</p>

  <div v-else>
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h1>Menu of {{ restaurant.name }}</h1>
      <button class="btn btn-primary" @click="openNew">New item</button>
    </div>

    <form
      class="my-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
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
      <select
        v-model="isAvailable"
        aria-label="Filter by availability"
        class="field sm:w-auto"
      >
        <option value="">Available and sold out</option>
        <option value="true">Available</option>
        <option value="false">Sold out</option>
      </select>
      <select v-model="sort" aria-label="Sort menu" class="field sm:w-auto">
        <option value="">Newest</option>
        <option value="price">Cheapest first</option>
        <option value="-price">Most expensive first</option>
      </select>
      <button class="btn btn-outline">Filter</button>
    </form>

    <form
      v-if="showForm"
      class="panel mb-6 grid gap-4 sm:grid-cols-2"
      @submit.prevent="save"
    >
      <h2 class="sm:col-span-2">
        {{ editingId ? 'Edit item' : 'New item' }}
      </h2>

      <label class="label">
        Name
        <input v-model="form.name" class="field" />
      </label>
      <label class="label">
        Price ($)
        <input v-model="form.price" type="number" step="any" class="field" />
      </label>
      <label class="label sm:col-span-2">
        Description
        <input v-model="form.description" class="field" />
      </label>
      <label class="check">
        <input v-model="form.isAvailable" type="checkbox" /> Available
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

    <p v-if="menuItems.length === 0" class="note">No menu items found.</p>

    <div v-else class="rows">
      <div v-for="item in menuItems" :key="item._id" class="row">
        <div class="mr-auto">
          <p class="font-semibold">{{ item.name }}</p>
          <p class="text-sm text-muted">${{ item.price.toFixed(2) }}</p>
        </div>
        <label class="check text-sm">
          <input
            type="checkbox"
            :checked="item.isAvailable"
            :disabled="saving"
            @change="toggleAvailable(item)"
          />
          Available
        </label>
        <div class="flex gap-2">
          <button
            class="btn btn-outline btn-small"
            @click="openEdit(item._id)"
          >
            Edit
          </button>
          <button class="btn btn-danger btn-small" @click="remove(item)">
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
