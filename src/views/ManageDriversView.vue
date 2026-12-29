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
  <div class="flex flex-wrap items-center justify-between gap-4">
    <h1>Manage drivers</h1>
    <button class="btn btn-primary" @click="openNew">New driver</button>
  </div>

  <div class="my-6 flex flex-wrap gap-2">
    <select
      v-model="vehicle"
      :disabled="loading"
      aria-label="Filter by vehicle"
      class="field w-auto capitalize"
      @change="applyFilter"
    >
      <option value="">All vehicles</option>
      <option v-for="v in vehicles" :key="v" :value="v">{{ v }}</option>
    </select>
    <select
      v-model="isAvailable"
      :disabled="loading"
      aria-label="Filter by availability"
      class="field w-auto"
      @change="applyFilter"
    >
      <option value="">Available and busy</option>
      <option value="true">Available</option>
      <option value="false">Busy</option>
    </select>
  </div>

  <form
    v-if="showForm"
    class="panel mb-6 grid gap-4 sm:grid-cols-2"
    @submit.prevent="save"
  >
    <h2 class="sm:col-span-2">
      {{ editingId ? 'Edit driver' : 'New driver' }}
    </h2>

    <label class="label">
      Name
      <input v-model="form.name" class="field" />
    </label>
    <label class="label">
      Phone
      <input v-model="form.phone" type="tel" class="field" />
    </label>
    <label class="label">
      Vehicle
      <select v-model="form.vehicle" class="field capitalize">
        <option value="" disabled>Choose a vehicle</option>
        <option v-for="v in vehicles" :key="v" :value="v">{{ v }}</option>
      </select>
    </label>
    <label class="check sm:self-end sm:py-3">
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

  <p v-if="loading" class="note" role="status">Loading...</p>
  <p v-else-if="error" class="error" role="alert">{{ error }}</p>
  <p v-else-if="drivers.length === 0" class="note">No drivers found.</p>

  <div v-else>
    <div class="rows">
      <div v-for="driver in drivers" :key="driver._id" class="row">
        <div class="mr-auto">
          <p class="font-semibold">{{ driver.name }}</p>
          <p class="flex gap-3 text-sm text-muted">
            <span class="capitalize">{{ driver.vehicle }}</span>
            <span>{{ driver.phone }}</span>
          </p>
        </div>
        <span
          class="badge"
          :class="driver.isAvailable ? 'badge-good' : 'badge-off'"
        >
          {{ driver.isAvailable ? 'Available' : 'Busy' }}
        </span>
        <div class="flex gap-2">
          <button class="btn btn-outline btn-small" @click="openEdit(driver)">
            Edit
          </button>
          <button
            :disabled="saving"
            class="btn btn-danger btn-small"
            @click="remove(driver)"
          >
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
