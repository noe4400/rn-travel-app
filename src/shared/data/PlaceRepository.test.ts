import { placeRepository } from './PlaceRepository';
import { places } from './places';

describe('PlaceRepository', () => {
  it('list returns all places', async () => {
    expect(await placeRepository.list()).toHaveLength(places.length);
  });

  it('getById returns the place', async () => {
    expect((await placeRepository.getById('andes-mountain'))?.name).toBe('Andes Mountain');
  });

  it('getById returns undefined for an unknown id', async () => {
    expect(await placeRepository.getById('nope')).toBeUndefined();
  });

  it('has unique ids and the specified Andes and Fuji values', () => {
    expect(new Set(places.map((p) => p.id)).size).toBe(places.length);
    const andes = places.find((p) => p.id === 'andes-mountain');
    expect(andes).toMatchObject({ price: 230, durationHours: 8, temperatureC: 16, rating: 4.5 });
    expect(places.find((p) => p.id === 'mount-fuji')?.rating).toBe(4.8);
  });
});
