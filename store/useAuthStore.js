import { supabase } from '../src/config/supabase'
import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  session: null,
  loading: true,
  isDemoMode: false,

  setDemoMode: (isDemoMode) => set({ isDemoMode }),

  initAuth: () => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      set({ session: session, loading: false });
    });
    return data.subscription;
  },

  signOut: async () => {
    set({ loading: true });
    await supabase.auth.signOut();
    set({ session: null, loading: false });
  }
}));