import { useEffect, useState } from 'react';

import { placeRepository } from './PlaceRepository';
import type { Place } from './types';

export function usePlaces(): { places: Place[]; loading: boolean } {
  const [state, setState] = useState<{ places: Place[]; loading: boolean }>({
    places: [],
    loading: true,
  });

  useEffect(() => {
    let active = true;
    placeRepository.list().then((list) => {
      if (active) setState({ places: list, loading: false });
    });
    return () => {
      active = false;
    };
  }, []);

  return state;
}

export function usePlace(id: string): { place: Place | undefined; loading: boolean } {
  const [state, setState] = useState<{ id: string; place: Place | undefined } | null>(null);

  useEffect(() => {
    let active = true;
    placeRepository.getById(id).then((place) => {
      if (active) setState({ id, place });
    });
    return () => {
      active = false;
    };
  }, [id]);

  // A result for a previous id counts as loading, so a stale place is never shown.
  const ready = state !== null && state.id === id;
  return { place: ready ? state.place : undefined, loading: !ready };
}
