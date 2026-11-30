import type { ImageSourcePropType } from 'react-native';

export type Place = {
  id: string;
  name: string;
  country: string;
  region: string;
  rating: number;
  durationHours: number;
  temperatureC: number;
  price: number;
  coordinate: { latitude: number; longitude: number };
  image: ImageSourcePropType;
  description: string;
};
