import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../styles/theme';

const palette = ['#385772', '#ff5833', '#2f6f57'];

export function AvatarStack({ labels, summary }: { labels: string[]; summary?: string }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.stack}>
        {labels.slice(0, 3).map((label, index) => (
          <View
            key={`${label}-${index}`}
            style={[
              styles.avatar,
              {
                backgroundColor: palette[index % palette.length],
                marginLeft: index === 0 ? 0 : -10,
              },
            ]}
          >
            <Text style={styles.avatarText}>{label.slice(0, 1).toUpperCase()}</Text>
          </View>
        ))}
      </View>
      {summary ? <Text style={styles.summary}>{summary}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.card,
  },
  avatarText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  summary: {
    color: theme.colors.blue,
    fontSize: 12,
    fontWeight: '700',
  },
});
