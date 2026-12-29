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
  <p v-if="loading">Loading...</p>
  <p v-else-if="error" class="font-bold text-red-600">{{ error }}</p>

  <div v-else>
    <h1 class="text-2xl font-bold">Menu of {{ restaurant.name }}</h1>

    <button
      class="my-4 bg-black px-4 py-2 font-bold text-white"
      @click="openNew"
    >
      + New item
    </button>

    <form class="mb-4 flex flex-wrap gap-2" @submit.prevent="loadMenu">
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
      <select v-model="isAvailable" class="border-2 border-black p-2">
        <option value="">Available and sold out</option>
        <option value="true">Available</option>
        <option value="false">Sold out</option>
      </select>
      <select v-model="sort" class="border-2 border-black p-2">
        <option value="">Newest</option>
        <option value="price">Cheapest first</option>
        <option value="-price">Most expensive first</option>
      </select>
      <button class="bg-black px-4 py-2 font-bold text-white">Filter</button>
    </form>

    <form
      v-if="showForm"
      class="mb-4 grid gap-2 border-2 border-black p-4"
      @submit.prevent="save"
    >
      <h2 class="text-xl font-bold">
        {{ editingId ? 'Edit item' : 'New item' }}
      </h2>

      <input
        v-model="form.name"
        placeholder="Name"
        class="border-2 border-black p-2"
      />
      <input
        v-model="form.description"
        placeholder="Description"
        class="border-2 border-black p-2"
      />
      <input
        v-model="form.price"
        type="number"
        step="any"
        placeholder="Price"
        class="border-2 border-black p-2"
      />
      <label>
        <input v-model="form.isAvailable" type="checkbox" /> Available
      </label>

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

    <p v-if="menuItems.length === 0">No menu items found.</p>

    <div
      v-for="item in menuItems"
      :key="item._id"
      class="flex flex-wrap items-center gap-2 border-b-2 border-black py-2"
    >
      <span class="mr-auto">
        <b>{{ item.name }}</b> · ${{ item.price.toFixed(2) }}
      </span>
      <label>
        <input
          type="checkbox"
          :checked="item.isAvailable"
          :disabled="saving"
          @change="toggleAvailable(item)"
        />
        Available
      </label>
      <button
        class="border-2 border-black px-3 py-1"
        @click="openEdit(item._id)"
      >
        Edit
      </button>
      <button class="border-2 border-black px-3 py-1" @click="remove(item)">
        Delete
      </button>
    </div>
  </div>
</template>
