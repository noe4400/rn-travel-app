import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { shadows, sizes, spacing, useTheme } from '@/shared/theme';

import { ActiveDot } from './ActiveDot';
import { AnimatedTabIcon } from './AnimatedTabIcon';

export type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export function TabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: TabBarProps): React.JSX.Element {
  const { tokens } = useTheme();

  return (
    <View
      role="tablist"
      style={[
        styles.bar,
        {
          backgroundColor: tokens.surface,
          paddingBottom: insets.bottom,
          height: sizes.tabBarHeight + insets.bottom,
          shadowColor: tokens.shadow,
        },
      ]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key];

        const onPress = (): void => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };

        const onLongPress = (): void => {
          emitter.emit({ type: 'tabLongPress', target: route.key });
        };

        return (
          <Pressable
            key={route.key}
            role="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarButtonTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.item}>
            <AnimatedTabIcon active={focused}>
              {options.tabBarIcon?.({
                focused,
                color: focused ? tokens.accent : tokens.textMuted,
                size: sizes.tabIcon,
              })}
            </AnimatedTabIcon>
            <ActiveDot active={focused} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    shadowOffset: { width: 0, height: shadows.tabBar.offsetY },
    shadowOpacity: shadows.tabBar.opacity,
    shadowRadius: shadows.tabBar.radius,
    elevation: shadows.tabBar.elevation,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
});
