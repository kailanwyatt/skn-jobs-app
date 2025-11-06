import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';

export interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  type: string;
}

class NetworkService {
  private static instance: NetworkService;
  private networkState: NetworkState = {
    isConnected: true,
    isInternetReachable: true,
    type: 'unknown',
  };
  private listeners: Set<(state: NetworkState) => void> = new Set();

  private constructor() {
    this.initialize();
  }

  static getInstance(): NetworkService {
    if (!NetworkService.instance) {
      NetworkService.instance = new NetworkService();
    }
    return NetworkService.instance;
  }

  private async initialize() {
    // Get initial state
    const state = await NetInfo.fetch();
    this.updateNetworkState(state);

    // Subscribe to network state changes
    NetInfo.addEventListener(state => {
      this.updateNetworkState(state);
    });
  }

  private updateNetworkState(state: NetInfo.NetInfoState) {
    this.networkState = {
      isConnected: state.isConnected ?? false,
      isInternetReachable: state.isInternetReachable ?? null,
      type: state.type,
    };

    // Notify all listeners
    this.listeners.forEach(listener => {
      listener(this.networkState);
    });
  }

  async getNetworkState(): Promise<NetworkState> {
    const state = await NetInfo.fetch();
    return {
      isConnected: state.isConnected ?? false,
      isInternetReachable: state.isInternetReachable ?? null,
      type: state.type,
    };
  }

  isOnline(): boolean {
    return this.networkState.isConnected === true;
  }

  subscribe(listener: (state: NetworkState) => void): () => void {
    this.listeners.add(listener);
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const networkService = NetworkService.getInstance();

/**
 * React hook for network state
 */
export function useNetworkState() {
  const [networkState, setNetworkState] = useState<NetworkState>({
    isConnected: true,
    isInternetReachable: true,
    type: 'unknown',
  });

  useEffect(() => {
    // Get initial state
    networkService.getNetworkState().then(setNetworkState);

    // Subscribe to changes
    const unsubscribe = networkService.subscribe(setNetworkState);

    return unsubscribe;
  }, []);

  return networkState;
}

