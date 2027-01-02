import { createRouter, createWebHistory } from 'vue-router';
import RestaurantListView from '@/views/RestaurantListView.vue';
import RestaurantView from '@/views/RestaurantView.vue';
import EditReviewView from '@/views/EditReviewView.vue';
import CartView from '@/views/CartView.vue';
import MyOrdersView from '@/views/MyOrdersView.vue';
import OrderView from '@/views/OrderView.vue';
import OrderDeskView from '@/views/OrderDeskView.vue';
import ManageRestaurantsView from '@/views/ManageRestaurantsView.vue';
import ManageMenuView from '@/views/ManageMenuView.vue';
import ManageDriversView from '@/views/ManageDriversView.vue';
import NotFoundView from '@/views/NotFoundView.vue';
import SignInView from '@/views/SignInView.vue';
import SignUpView from '@/views/SignUpView.vue';
import { useAuthStore } from '@/stores/auth';

const signedIn = { requiresAuth: true };
const staffOnly = { requiresAuth: true, roles: ['staff', 'admin'] };
const router = createRouter({
  history: createWebHistory(),
  routes: [
    // អ្នកណាក៏ចូលបាន
    { path: '/', name: 'restaurants', component: RestaurantListView },
    { path: '/restaurants/:id', name: 'restaurant', component: RestaurantView },
    { path: '/cart', name: 'cart', component: CartView },

    // ត្រូវ sign in
    {
      path: '/reviews/:id/edit',
      name: 'edit-review',
      component: EditReviewView,
      meta: signedIn,
    },
    {
      path: '/orders',
      name: 'my-orders',
      component: MyOrdersView,
      meta: signedIn,
    },
    {
      path: '/orders/:id',
      name: 'order',
      component: OrderView,
      meta: signedIn,
    },

    // staff និង admin ប៉ុណ្ណោះ
    {
      path: '/staff/orders',
      name: 'order-desk',
      component: OrderDeskView,
      meta: staffOnly,
    },
    {
      path: '/staff/restaurants',
      name: 'manage-restaurants',
      component: ManageRestaurantsView,
      meta: staffOnly,
    },
    {
      path: '/staff/restaurants/:id/menu',
      name: 'manage-menu',
      component: ManageMenuView,
      meta: staffOnly,
    },
    {
      path: '/staff/drivers',
      name: 'manage-drivers',
      component: ManageDriversView,
      meta: staffOnly,
    },

    // អ្នកមិនទាន់ sign in
    {
      path: '/sign-in',
      name: 'sign-in',
      component: SignInView,
      meta: { guestOnly: true },
    },
    {
      path: '/sign-up',
      name: 'sign-up',
      component: SignUpView,
      meta: { guestOnly: true },
    },

    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
  ],
});
router.beforeEach((to) => {
  const auth = useAuthStore();

  // 1) page ត្រូវ sign in តែ user មិនទាន់ sign in
  if (to.meta.requiresAuth && !auth.isSignedIn) {
    return { name: 'sign-in', query: { redirect: to.fullPath } };
  }
  // 2) role របស់ user មិនត្រូវ
  if (to.meta.roles && !to.meta.roles.includes(auth.user?.role)) {
    return { name: 'restaurants' };
  }
  // 3) sign in ហើយ មិនបាច់ចូល sign-in ទៀត
  if (to.meta.guestOnly && auth.isSignedIn) {
    return { name: 'restaurants' };
  }
});

export default router;
