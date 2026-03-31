import { StyleSheet, View } from 'react-native';

import { theme } from '../styles/theme';

export function SkeletonBlock({ height = 96 }: { height?: number }) {
  return <View style={[styles.block, { height }]} />;
}

const styles = StyleSheet.create({
  block: {
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.skeleton,
    opacity: 0.9,
  },
});
