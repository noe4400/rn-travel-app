import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

type GlobeProps = {
  size: number;
  color: string;
};

/**
 * Placeholder globe icon (outline: circle, equator, meridian, two parallels).
 * Replace the paths with the real asset when it is provided. Kept as its own
 * component so the animation can wrap it later without touching the layout.
 */
export function Globe({ size, color }: GlobeProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden>
      <Circle cx={12} cy={12} r={10} stroke={color} strokeWidth={1.75} />
      <Ellipse cx={12} cy={12} rx={4.5} ry={10} stroke={color} strokeWidth={1.75} />
      <Path d="M2 12h20" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
      <Path d="M4 7h16M4 17h16" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}
