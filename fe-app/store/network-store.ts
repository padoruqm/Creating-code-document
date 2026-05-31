import { create } from 'zustand';

interface NetworkState {
  requestCount: number;
  showSpinner: boolean;
  beginRequest: () => void;
  endRequest: () => void;
  resetRequests: () => void;
}

export const useNetworkStore = create<NetworkState>((set) => ({
  requestCount: 0,
  showSpinner: false,
  beginRequest: () =>
    set((state) => {
      const requestCount = state.requestCount + 1;
      return {
        requestCount,
        showSpinner: requestCount > 0,
      };
    }),
  endRequest: () =>
    set((state) => {
      const requestCount = Math.max(0, state.requestCount - 1);
      return {
        requestCount,
        showSpinner: requestCount > 0,
      };
    }),
  resetRequests: () => set({ requestCount: 0, showSpinner: false }),
}));
