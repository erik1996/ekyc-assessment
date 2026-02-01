/**
 * Keyboard utilities - Helper functions for keyboard and scroll management
 */

import type { RefObject } from 'react';
import type { ScrollView, View } from 'react-native';

/**
 * Scroll to input when keyboard appears
 * @param inputRef - Reference to the input's wrapper View
 * @param scrollViewRef - Reference to the ScrollView
 * @param offset - Vertical offset from top (default: 200)
 */
export function scrollToInputOnFocus(
  inputRef: View | null,
  scrollViewRef: RefObject<ScrollView | null>,
  offset: number = 200
): void {
  setTimeout(() => {
    if (inputRef && scrollViewRef.current) {
      inputRef.measure((x, y, width, height, pageX, pageY) => {
        const scrollY = Math.max(0, pageY - offset);
        scrollViewRef.current?.scrollTo({
          y: scrollY,
          animated: true,
        });
      });
    } else if (scrollViewRef.current) {
      // Fallback: scroll to end if ref not available
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, 300);
}
