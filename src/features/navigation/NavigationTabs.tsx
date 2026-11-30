import { Tabs } from 'expo-router';

import { useTheme } from '@/shared/theme';

import { TabBar } from './TabBar';
import { TabIcon } from './icons/TabIcon';
import { tabs } from './tabs';

export function NavigationTabs(): React.JSX.Element {
  const { tokens } = useTheme();

  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      {tabs.map(({ route, icon, label }) => (
        <Tabs.Screen
          key={route}
          name={route}
          options={{
            title: label,
            tabBarAccessibilityLabel: label,
            tabBarButtonTestID: `tab-${icon}`,
            tabBarIcon: ({ focused, color }) => (
              <TabIcon name={icon} focused={focused} color={color} cutoutColor={tokens.surface} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
