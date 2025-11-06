import { useState, useEffect } from 'react';
import { Dimensions, Platform } from 'react-native';

/**
 * Breakpoints for responsive design
 */
export const BREAKPOINTS = {
  tablet: 768,
  largeTablet: 1024,
};

/**
 * Hook to detect if device is a tablet
 */
export const useIsTablet = () => {
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });

    return () => subscription?.remove();
  }, []);

  const isTablet = dimensions.width >= BREAKPOINTS.tablet;
  const isLargeTablet = dimensions.width >= BREAKPOINTS.largeTablet;

  return { isTablet, isLargeTablet, width: dimensions.width, height: dimensions.height };
};

/**
 * Get number of columns for grid layout based on screen width
 */
export const getGridColumns = (width: number): number => {
  if (width >= BREAKPOINTS.largeTablet) {
    return 3; // Large tablets: 3 columns
  } else if (width >= BREAKPOINTS.tablet) {
    return 2; // Small tablets: 2 columns
  }
  return 1; // Phones: 1 column
};

/**
 * Get number of columns for category grid
 */
export const getCategoryGridColumns = (width: number): number => {
  if (width >= BREAKPOINTS.largeTablet) {
    return 5; // Large tablets: 5 columns
  } else if (width >= BREAKPOINTS.tablet) {
    return 4; // Small tablets: 4 columns
  }
  return 3; // Phones: 3 columns (horizontal scroll)
};

/**
 * Get card width for grid layouts
 */
export const getCardWidth = (width: number, columns: number, spacing: number = 16): number => {
  const padding = 32; // Total horizontal padding
  const gaps = spacing * (columns - 1);
  return (width - padding - gaps) / columns;
};

/**
 * Get max width for content containers on tablets
 */
export const getMaxContentWidth = (width: number): number => {
  if (width >= BREAKPOINTS.largeTablet) {
    return 1200; // Large tablets: max 1200px
  } else if (width >= BREAKPOINTS.tablet) {
    return 900; // Small tablets: max 900px
  }
  return width; // Phones: full width
};

/**
 * Get horizontal padding based on screen size
 */
export const getHorizontalPadding = (width: number): number => {
  if (width >= BREAKPOINTS.largeTablet) {
    return 48; // Large tablets: more padding
  } else if (width >= BREAKPOINTS.tablet) {
    return 32; // Small tablets: moderate padding
  }
  return 16; // Phones: standard padding
};

