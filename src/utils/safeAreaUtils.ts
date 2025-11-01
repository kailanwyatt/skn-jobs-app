import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Hook to get bottom spacing for tab bar
 * Returns the appropriate height to account for tab bar + safe area
 */
export const useTabBarBottomSpacing = () => {
  const insets = useSafeAreaInsets();
  return 100 + insets.bottom; // Base tab bar height + safe area bottom
};

/**
 * Hook to get tab bar style with proper safe area handling
 */
export const useTabBarStyle = () => {
  const insets = useSafeAreaInsets();
  
  return {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 0,
    paddingBottom: Math.max(insets.bottom, 8),
    paddingTop: 8,
    height: 70 + Math.max(insets.bottom - 8, 0),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  };
};
