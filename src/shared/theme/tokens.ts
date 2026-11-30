export type Tokens = {
  background: string;
  surface: string;
  textPrimary: string;
  textMuted: string;
  textOnPhoto: string;
  accent: string;
  accentContrast: string;
  dot: string;
  border: string;
  chipText: string;
  overlay: string;
  gradientStart: string;
  gradientEnd: string;
  shadow: string;
};

const light = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  textPrimary: '#2F2F2F',
  textMuted: '#888888',
  textOnPhoto: '#FFFFFF',
  accent: '#2F2F2F',
  accentContrast: '#FFFFFF',
  dot: '#FF4A4A',
  border: '#D2D2D2',
  chipText: '#C5C5C5',
  overlay: 'rgba(29, 29, 29, 0.4)',
  gradientStart: '#0172B2',
  gradientEnd: '#001645',
  shadow: '#000000',
} satisfies Tokens;

const dark = {
  background: '#000000',
  surface: '#121212',
  textPrimary: '#FFFFFF',
  textMuted: '#A0A0A0',
  textOnPhoto: '#FFFFFF',
  accent: '#FFFFFF',
  accentContrast: '#000000',
  dot: '#FF4A4A',
  border: '#3A3A3A',
  chipText: '#6E6E6E',
  overlay: 'rgba(29, 29, 29, 0.4)',
  gradientStart: '#0172B2',
  gradientEnd: '#001645',
  shadow: '#000000',
} satisfies Tokens;

export const tokens = { light, dark } as const;

export const fontFamilies = {
  lobster: 'Lobster_400Regular',
  montserrat: 'Montserrat_400Regular',
  montserratBold: 'Montserrat_700Bold',
  interMedium: 'Inter_500Medium',
  poppinsSemiBold: 'Poppins_600SemiBold',
  robotoRegular: 'Roboto_400Regular',
  robotoMedium: 'Roboto_500Medium',
  robotoSemiBold: 'Roboto_600SemiBold',
} as const;

export const fontSizes = {
  splashTitle: 44,
  splashTagline: 20,
  greeting: 30,
  subtitle: 20,
  sectionTitle: 20,
  body: 16,
} as const;

export const spacing = {
  xs: 4,
  sm: 9,
  md: 16,
  lg: 27,
} as const;

export const radii = {
  searchField: 20,
  pill: 999,
} as const;

export const sizes = {
  avatar: 75,
  borderWidth: 2,
  iconSetting: 24,
  heartButton: 44,
  activeDot: 8,
  tabIcon: 26,
  tabIconStroke: 1.8,
  tabIconLift: 3,
  tabIconSquash: 0.75,
  tabBarHeight: 64,
} as const;

export const shadows = {
  tabBar: { offsetY: -2, opacity: 0.08, radius: 12, elevation: 8 },
} as const;
