import { StyleSheet, Text, View } from 'react-native';

import { fontFamilies, fontSizes, useTheme } from '@/shared/theme';

type TabPlaceholderProps = { title: string };

/** Temporary screen body. Each tab's feature task replaces it. */
export function TabPlaceholder({ title }: TabPlaceholderProps): React.JSX.Element {
  const { tokens } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <Text style={[styles.title, { color: tokens.textPrimary }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fontFamilies.poppinsSemiBold, fontSize: fontSizes.sectionTitle },
});
