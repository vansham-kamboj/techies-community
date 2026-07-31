export type NavZone = 'main' | 'events' | 'organizer';

export interface NavLink {
  label: string;
  href: string;
}

export interface ZoneConfig {
  id: NavZone;
  match: (pathname: string) => boolean;
  links: NavLink[];
}

export const navZones: ZoneConfig[] = [
  {
    id: 'organizer',
    match: (pathname) => pathname.startsWith('/dashboard') || (pathname.startsWith('/events/') && (pathname.includes('/registrations') || pathname.includes('/scan') || pathname.includes('/dashboard'))) || (pathname.startsWith('/series/') && pathname.includes('/dashboard')),
    links: [
      { label: 'Overview', href: '/dashboard' },
      { label: 'Events', href: '/dashboard/events' },
      { label: 'Series', href: '/dashboard/series' },
      { label: 'Community', href: '/dashboard/community' },
    ]
  },
  {
    id: 'events',
    match: (pathname) => pathname.startsWith('/events') || pathname.startsWith('/series'),
    links: [
      { label: 'Back to Events', href: '/events' },
      { label: 'My Registrations', href: '/profile' },
    ]
  },
  {
    id: 'main',
    match: (pathname) => true,
    links: [
      { label: 'Events', href: '/events' },
      { label: 'Connections', href: '/connections' },
    ]
  }
];
