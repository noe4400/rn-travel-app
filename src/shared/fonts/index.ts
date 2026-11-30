import { Inter_500Medium } from '@expo-google-fonts/inter';
import { Lobster_400Regular } from '@expo-google-fonts/lobster';
import { Montserrat_400Regular, Montserrat_700Bold } from '@expo-google-fonts/montserrat';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { Roboto_400Regular, Roboto_500Medium, Roboto_600SemiBold } from '@expo-google-fonts/roboto';
import { useFonts } from 'expo-font';

import { fontFamilies } from '../theme/tokens';

/** Keys are the font family names in `fontFamilies`; values are the font files. */
export const fontMap = {
  [fontFamilies.lobster]: Lobster_400Regular,
  [fontFamilies.montserrat]: Montserrat_400Regular,
  [fontFamilies.montserratBold]: Montserrat_700Bold,
  [fontFamilies.interMedium]: Inter_500Medium,
  [fontFamilies.poppinsSemiBold]: Poppins_600SemiBold,
  [fontFamilies.robotoRegular]: Roboto_400Regular,
  [fontFamilies.robotoMedium]: Roboto_500Medium,
  [fontFamilies.robotoSemiBold]: Roboto_600SemiBold,
};

/** Returns true when all fonts are loaded or loading failed (so the app is never stuck). */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts(fontMap);
  return loaded || error !== null;
}
