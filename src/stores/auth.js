import { defineStore } from 'pinia';
import * as authService from '@/services/authService';

const KEY = 'brutaleats-auth';

function loadAuth() {
  const saved = localStorage.getItem(KEY);
  return saved ? JSON.parse(saved) : { token: '', user: null };
}

export const useAuthStore = defineStore('auth', {
  state: () => loadAuth(),

  getters: {
    isSignedIn: (state) => Boolean(state.token),
    isStaff: (state) => ['staff', 'admin'].includes(state.user?.role),
    isAdmin: (state) => state.user?.role === 'admin',
  },
  actions: {
    save({ token, user }) {
      this.token = token;
      this.user = user;
      localStorage.setItem(KEY, JSON.stringify({ token, user }));
    },

    async signUp(form) {
      const result = await authService.signUp(form);
      this.save(result.data);
    },

    async signIn(form) {
      const result = await authService.signIn(form);
      this.save(result.data);
    },

    async loadUser() {
      const result = await authService.getMe();
      this.save({ token: this.token, user: result.data });
    },

    signOut() {
      this.token = '';
      this.user = null;
      localStorage.removeItem(KEY);
    },
  },
});
