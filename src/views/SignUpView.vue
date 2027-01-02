<script>
import { useAuthStore } from '@/stores/auth';

export default {
  data() {
    return {
      auth: useAuthStore(),
      name: '', // ថ្មី
      email: '',
      password: '',
      error: '',
      saving: false,
    };
  },

  methods: {
    async submit() {
      if (this.saving) return;
      this.saving = true;
      this.error = '';
      try {
        // ប្តូរ signIn ទៅ signUp ហើយថែម name
        await this.auth.signUp({
          name: this.name,
          email: this.email,
          password: this.password,
        });
        const next = this.$route.query.redirect;
        const isSafe = typeof next === 'string' && next.startsWith('/');
        this.$router.push(isSafe ? next : '/');
      } catch (err) {
        this.error = err.message;
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>
<template>
  <div class="mx-auto max-w-sm">
    <h1>Create an account</h1>

    <form class="panel mt-6 grid gap-4" @submit.prevent="submit">
      <label class="label">
        Name
        <input v-model="name" autocomplete="name" required class="field" />
      </label>
      <label class="label">
        Email
        <input
          v-model="email"
          type="email"
          autocomplete="email"
          required
          class="field"
        />
      </label>
      <label class="label">
        Password (8 characters or more)
        <input
          v-model="password"
          type="password"
          autocomplete="new-password"
          minlength="8"
          required
          class="field"
        />
      </label>

      <p v-if="error" class="error" role="alert">{{ error }}</p>

      <button :disabled="saving" class="btn btn-primary">
        {{ saving ? 'Creating...' : 'Create account' }}
      </button>
    </form>

    <p class="mt-4 text-center text-sm">
      Have an account?
      <RouterLink
        :to="{ name: 'sign-in', query: $route.query }"
        class="font-semibold underline"
      >
        Sign in
      </RouterLink>
    </p>
  </div>
</template>
