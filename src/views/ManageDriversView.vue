<script>
import {
  getDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
} from '@/services/driverService';

function emptyForm() {
  return { name: '', phone: '', vehicle: '', isAvailable: true };
}

export default {
  data() {
    return {
      drivers: [],
      pagination: null,
      vehicle: '',
      isAvailable: '',
      page: 1,
      loading: false,
      error: '',

      vehicles: ['motorbike', 'tuktuk', 'car'],

      showForm: false,
      editingId: null,
      form: emptyForm(),
      original: null,
      formError: '',
      saving: false,
    };
  },

  created() {
    this.loadDrivers();
  },

  methods: {
    async loadDrivers() {
      this.loading = true;
      this.error = '';
      try {
        const result = await getDrivers({
          vehicle: this.vehicle,
          isAvailable: this.isAvailable,
          page: this.page,
        });
        if (result.data.length === 0 && this.page > 1) {
          this.page = this.page - 1;
          await this.loadDrivers();
          return;
        }
        this.drivers = result.data;
        this.pagination = result.pagination;
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },

    applyFilter() {
      this.page = 1;
      this.loadDrivers();
    },

    changePage(step) {
      this.page = this.page + step;
      this.loadDrivers();
    },

    openNew() {
      this.editingId = null;
      this.original = null;
      this.form = emptyForm();
      this.formError = '';
      this.showForm = true;
    },

    openEdit(driver) {
      const { name, phone, vehicle, isAvailable } = driver;
      this.form = { name, phone, vehicle, isAvailable };
      this.original = { ...this.form };
      this.editingId = driver._id;
      this.formError = '';
      this.showForm = true;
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
            await updateDriver(this.editingId, changes);
          }
        } else {
          await createDriver(this.form);
        }
        this.showForm = false;
        await this.loadDrivers();
      } catch (err) {
        this.formError = err.message;
      } finally {
        this.saving = false;
      }
    },

    async remove(driver) {
      if (this.saving) return;
      if (!confirm(`Delete ${driver.name}?`)) return;
      this.saving = true;
      try {
        await deleteDriver(driver._id);
      } catch (err) {
        alert(err.message);
        return;
      } finally {
        this.saving = false;
      }
      this.loadDrivers();
    },
  },
};
</script>

<template>
  <h1 class="text-2xl font-bold">Manage drivers</h1>

  <div class="my-4 flex flex-wrap gap-2">
    <select
      v-model="vehicle"
      :disabled="loading"
      class="border-2 border-black p-2"
      @change="applyFilter"
    >
      <option value="">All vehicles</option>
      <option v-for="v in vehicles" :key="v" :value="v">{{ v }}</option>
    </select>
    <select
      v-model="isAvailable"
      :disabled="loading"
      class="border-2 border-black p-2"
      @change="applyFilter"
    >
      <option value="">Available and busy</option>
      <option value="true">Available</option>
      <option value="false">Busy</option>
    </select>
    <button class="bg-black px-4 py-2 font-bold text-white" @click="openNew">
      + New driver
    </button>
  </div>

  <form
    v-if="showForm"
    class="mb-4 grid gap-2 border-2 border-black p-4"
    @submit.prevent="save"
  >
    <h2 class="text-xl font-bold">
      {{ editingId ? 'Edit driver' : 'New driver' }}
    </h2>

    <input
      v-model="form.name"
      placeholder="Name"
      class="border-2 border-black p-2"
    />
    <input
      v-model="form.phone"
      placeholder="Phone"
      class="border-2 border-black p-2"
    />
    <select v-model="form.vehicle" class="border-2 border-black p-2">
      <option value="" disabled>Vehicle</option>
      <option v-for="v in vehicles" :key="v" :value="v">{{ v }}</option>
    </select>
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

  <p v-if="loading">Loading...</p>
  <p v-else-if="error" class="font-bold text-red-600">{{ error }}</p>
  <p v-else-if="drivers.length === 0">No drivers found.</p>

  <div v-else>
    <div
      v-for="driver in drivers"
      :key="driver._id"
      class="flex flex-wrap items-center gap-2 border-b-2 border-black py-2"
    >
      <span class="mr-auto">
        <b>{{ driver.name }}</b> · {{ driver.vehicle }} · {{ driver.phone }} ·
        {{ driver.isAvailable ? 'Available' : 'Busy' }}
      </span>
      <button class="border-2 border-black px-3 py-1" @click="openEdit(driver)">
        Edit
      </button>
      <button
        :disabled="saving"
        class="border-2 border-black px-3 py-1 disabled:opacity-40"
        @click="remove(driver)"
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
