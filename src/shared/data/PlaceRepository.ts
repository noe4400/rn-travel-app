import { places } from './places';
import type { Place } from './types';

export interface PlaceRepository {
  list(): Promise<Place[]>;
  getById(id: string): Promise<Place | undefined>;
}

export function createHardcodedPlaceRepository(source: Place[] = places): PlaceRepository {
  return {
    list: async () => [...source],
    getById: async (id) => source.find((place) => place.id === id),
  };
}

export const placeRepository: PlaceRepository = createHardcodedPlaceRepository();
