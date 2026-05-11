'use client';

const iconMap = {
  bed:      'fa-solid fa-bed',
  bath:     'fa-solid fa-bath',
  car:      'fa-solid fa-car',
  area:     'fa-solid fa-vector-square',
  share:    'fa-solid fa-arrow-up-from-bracket',
  arrow:    'fa-solid fa-arrow-right',
  external: 'fa-solid fa-up-right-from-square',
  route:    'fa-solid fa-diamond-turn-right',
  search:   'fa-solid fa-magnifying-glass',
  pin:      'fa-solid fa-location-dot',
  wapp:     'fa-brands fa-whatsapp',
  phone:    'fa-solid fa-phone',
  mail:     'fa-regular fa-envelope',
  close:    'fa-solid fa-xmark',
  grid:     'fa-solid fa-table-cells-large',
  map:      'fa-solid fa-map',
  sliders:  'fa-solid fa-sliders',
  menu:     'fa-solid fa-bars',
  chevron:  'fa-solid fa-chevron-down',
} as const;

interface Props {
  name: keyof typeof iconMap;
  size?: number;
}

export default function Icon({ name, size = 16 }: Props) {
  const cls = iconMap[name];
  return (
    <i
      className={cls}
      style={{ fontSize: size, lineHeight: 1, display: 'inline-block', width: size, textAlign: 'center' }}
      aria-hidden="true"
    />
  );
}
