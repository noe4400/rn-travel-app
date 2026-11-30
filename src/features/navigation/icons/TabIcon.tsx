import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { sizes } from '@/shared/theme';

import type { TabIconName } from '../tabs';
import { iconShapes } from './paths';

type TabIconProps = {
  name: TabIconName;
  focused: boolean;
  /** Fill and stroke color of the icon. */
  color: ColorValue;
  /** Color of the detail line cut out of a filled icon. */
  cutoutColor: ColorValue;
};

export function TabIcon({ name, focused, color, cutoutColor }: TabIconProps): React.JSX.Element {
  const { body, detail } = iconShapes[name];
  return (
    <Svg width={sizes.tabIcon} height={sizes.tabIcon} viewBox="0 0 24 24" fill="none">
      <Path
        d={body}
        fill={focused ? color : 'none'}
        stroke={color}
        strokeWidth={sizes.tabIconStroke}
        strokeLinejoin="round"
        strokeLinecap="round"
        fillRule="evenodd"
      />
      {detail ? (
        <Path
          d={detail}
          stroke={focused ? cutoutColor : color}
          strokeWidth={sizes.tabIconStroke}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </Svg>
  );
}
