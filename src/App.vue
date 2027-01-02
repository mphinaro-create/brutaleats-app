<script>
import AppLogo from '@/components/AppLogo.vue';
import { useCartStore } from '@/stores/cart';
import { useAuthStore } from '@/stores/auth';
export default {
  components: { AppLogo },

  data() {
    return { cart: useCartStore(), auth: useAuthStore() };
  },

  methods: {
    signOut() {
      this.auth.signOut();
      this.$router.push('/');
    },
  },
};
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header class="z-20 border-b border-line bg-white lg:sticky lg:top-0">
      <div
        class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 sm:px-6"
      >
        <RouterLink to="/" class="py-3" aria-label="Dik Dol home">
          <AppLogo />
        </RouterLink>

        <nav
          class="order-last -mx-4 flex w-screen gap-5 overflow-x-auto px-4 text-sm font-semibold whitespace-nowrap text-muted sm:-mx-6 sm:px-6 lg:order-none lg:mx-0 lg:w-auto lg:flex-1 lg:px-0"
          aria-label="Main"
        >
          <RouterLink to="/" class="nav-link">Restaurants</RouterLink>

          <RouterLink v-if="auth.isSignedIn" to="/orders" class="nav-link">
            My orders
          </RouterLink>

          <template v-if="auth.isStaff">
            <span class="my-3 w-px shrink-0 bg-line lg:ml-auto"></span>
            <RouterLink to="/staff/orders" class="nav-link">
              Order desk
            </RouterLink>
            <RouterLink to="/staff/restaurants" class="nav-link">
              Manage restaurants
            </RouterLink>
            <RouterLink to="/staff/drivers" class="nav-link"
              >Drivers</RouterLink
            >
          </template>
        </nav>

        <RouterLink to="/cart" class="btn btn-primary ml-auto lg:ml-0">
          Cart
          <span
            class="min-w-6 rounded-md bg-white px-1.5 text-center text-sm text-brand"
          >
            {{ cart.count }}
          </span>
        </RouterLink>
        <template v-if="auth.isSignedIn">
          <span class="text-sm font-semibold">{{ auth.user.name }}</span>
          <button class="btn btn-outline btn-small" @click="signOut">
            Sign out
          </button>
        </template>
        <RouterLink v-else to="/sign-in" class="btn btn-outline btn-small">
          Sign in
        </RouterLink>
      </div>
    </header>

    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
      <RouterView />
    </main>

    <footer class="mt-8">
      <div class="krama krama-khmer h-[18px]"></div>
      <div
        class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-muted sm:px-6"
      >
        <AppLogo class="text-ink" />
        <p>© 2026 Dik Dol. Food delivery in Phnom Penh</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.nav-link {
  padding-block: 0.75rem;
  border-bottom: 3px solid transparent;
}
.nav-link:hover {
  color: var(--color-ink);
}
.nav-link.router-link-active {
  color: var(--color-ink);
  border-color: var(--color-brand);
}
</style>
