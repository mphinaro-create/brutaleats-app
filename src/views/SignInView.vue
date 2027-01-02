<script>
import { useAuthStore } from '@/stores/auth';

export default {
  data() {
    return {
      auth: useAuthStore(),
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
        await this.auth.signIn({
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
    <h1>Sign in</h1>

    <form class="panel mt-6 grid gap-4" @submit.prevent="submit">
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
        Password
        <input
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
          class="field"
        />
      </label>

      <p v-if="error" class="error" role="alert">{{ error }}</p>

      <button :disabled="saving" class="btn btn-primary">
        {{ saving ? 'Signing in...' : 'Sign in' }}
      </button>
    </form>

    <p class="mt-4 text-center text-sm">
      New here?
      <RouterLink
        :to="{ name: 'sign-up', query: $route.query }"
        class="font-semibold underline"
      >
        Create an account
      </RouterLink>
    </p>
  </div>
</template>
