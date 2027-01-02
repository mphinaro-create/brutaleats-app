<script>
import { useCartStore } from '@/stores/cart';
import { createOrder } from '@/services/orderService';
import { useAuthStore } from '@/stores/auth';
export default {
  data() {
    const auth = useAuthStore();
    return {
      auth,
      cart: useCartStore(),
      customerName: auth.user?.name || '',
      customerPhone: localStorage.getItem('phone') || '',
      error: '',
      saving: false,
    };
  },

  methods: {
    async placeOrder() {
      if (this.saving) return;
      this.saving = true;
      this.error = '';
      try {
        const result = await createOrder({
          customerName: this.customerName,
          customerPhone: this.customerPhone,
          restaurant: this.cart.restaurant._id,
          items: this.cart.items.map((item) => ({
            menuItem: item._id,
            quantity: item.quantity,
          })),
        });
        localStorage.setItem('phone', result.data.customerPhone);
        this.cart.clear();
        this.$router.push(`/orders/${result.data._id}`);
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
  <h1>Cart and checkout</h1>

  <div v-if="cart.items.length === 0" class="note">
    <p class="mb-4">Your cart is empty.</p>
    <RouterLink to="/" class="btn btn-primary">Choose a restaurant</RouterLink>
  </div>

  <div v-else class="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem]">
    <section>
      <h2 class="mb-3">{{ cart.restaurant.name }}</h2>

      <div class="rows">
        <div v-for="item in cart.items" :key="item._id" class="row">
          <div class="mr-auto">
            <p class="font-semibold">{{ item.name }}</p>
            <p class="text-sm text-muted">${{ item.price.toFixed(2) }} each</p>
          </div>
          <div class="flex items-center rounded-lg border border-line">
            <button
              class="size-10 text-lg font-semibold hover:text-brand"
              :aria-label="`One less ${item.name}`"
              @click="cart.changeQuantity(item, -1)"
            >
              −
            </button>
            <span class="min-w-6 text-center font-semibold">
              {{ item.quantity }}
            </span>
            <button
              class="size-10 text-lg font-semibold hover:text-brand"
              :aria-label="`One more ${item.name}`"
              @click="cart.changeQuantity(item, 1)"
            >
              +
            </button>
          </div>
          <span class="w-16 text-right font-semibold">
            ${{ (item.price * item.quantity).toFixed(2) }}
          </span>
          <button
            class="btn btn-danger btn-small"
            @click="cart.remove(item._id)"
          >
            Remove
          </button>
        </div>
      </div>
    </section>

    <form class="panel grid gap-4 self-start" @submit.prevent="placeOrder">
      <h2>Your details</h2>
      <template v-if="auth.isSignedIn">
        <label class="label">
          Your name
          <input v-model="customerName" autocomplete="name" class="field" />
        </label>
        <label class="label">
          Your phone
          <input
            v-model="customerPhone"
            type="tel"
            autocomplete="tel"
            class="field"
          />
        </label>
      </template>
      <p
        class="flex items-baseline justify-between border-t border-line pt-4 font-semibold"
      >
        Estimated total
        <span class="text-2xl font-bold">${{ cart.total.toFixed(2) }}</span>
      </p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button v-if="auth.isSignedIn" :disabled="saving" class="btn btn-primary">
        {{ saving ? 'Sending...' : 'Place order' }}
      </button>
      <RouterLink
        v-else
        :to="{ name: 'sign-in', query: { redirect: '/cart' } }"
        class="btn btn-primary"
      >
        Sign in to order
      </RouterLink>
    </form>
  </div>
</template>
