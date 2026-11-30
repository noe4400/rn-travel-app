export const strings = {
  splash: {
    title: 'Travel',
    tagline: 'Find Your Dream\nDestination With Us',
  },
  home: {
    greeting: 'Hi, {name}',
    subtitle: 'Explore the world',
    searchPlaceholder: 'Search places',
    popularPlaces: 'Popular places',
    viewAll: 'View all',
  },
  tabs: {
    home: 'Home',
    history: 'History',
    favorites: 'Favorites',
    profile: 'Profile',
  },
  details: {
    bookNow: 'Book Now',
  },
} as const;

/** Replaces `{key}` placeholders in a string. */
export function format(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}
