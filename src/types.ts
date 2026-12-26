export type CameraFacingMode = 'environment' | 'user';

export const RESTAURANT_ZONES = [
  'Kitchen',
  'Dining',
  'Counter',
  'Storage',
] as const;

export type RestaurantZone = (typeof RESTAURANT_ZONES)[number];

export const INTERVAL_OPTIONS = [
  { label: '15 sec', value: 15 },
  { label: '30 sec', value: 30 },
  { label: '60 sec', value: 60 },
  { label: 'Off', value: 0 },
];
