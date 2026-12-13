import { useState } from 'react';
import { PlantId } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';

export function BrandLogoMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const sizeClass =
    size === 'md' ? 'w-16 h-16 rounded-lg' : 'w-8 h-8 rounded shrink-0';

  return (
    <img
      src="/TerraceMaali.svg"
      alt=""
      aria-hidden="true"
      className={`${sizeClass} object-cover`}
    />
  );
}

const PLANT_IMAGE_MAP: Record<string, string> = {
  tomato: 'https://images.unsplash.com/photo-1623171752459-d9e0c5ee858a?auto=format&fit=crop&w=320&q=80',
  coriander: 'https://images.unsplash.com/photo-1792202186292-f55893024272?auto=format&fit=crop&w=320&q=80',
  chilli: 'https://images.unsplash.com/photo-1754994701837-83376fb06c42?auto=format&fit=crop&w=320&q=80',
  spinach: 'https://images.unsplash.com/photo-1592419391068-9bd09dd58510?auto=format&fit=crop&w=320&q=80',
  mint: 'https://images.unsplash.com/photo-1618130070080-91f4d55a2383?auto=format&fit=crop&w=320&q=80',
  brinjal: 'https://images.unsplash.com/photo-1613881553903-4543f5f2cac9?auto=format&fit=crop&w=320&q=80',
  okra: 'https://images.unsplash.com/photo-1794262539353-aa83b22189ea?auto=format&fit=crop&w=320&q=80',
  fenugreek: 'https://images.unsplash.com/photo-1640671511581-0cc93ea3ebf2?auto=format&fit=crop&w=320&q=80',
  radish: 'https://images.unsplash.com/photo-1683355739327-dbd09d6be6b7?auto=format&fit=crop&w=320&q=80',
  marigold: 'https://images.unsplash.com/photo-1661142175513-a5f0871f1ad1?auto=format&fit=crop&w=320&q=80',
  tulsi: 'https://images.unsplash.com/photo-1562957429-ff708ca20e95?auto=format&fit=crop&w=320&q=80',
  curry_leaf: 'https://images.unsplash.com/photo-1485134532658-d720895a3b5e?auto=format&fit=crop&w=320&q=80',
  bottle_gourd: 'https://images.unsplash.com/photo-1730127487636-b7fe550af030?auto=format&fit=crop&w=320&q=80',
  cherry_tomato: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=320&q=80',
  lemongrass: 'https://images.unsplash.com/photo-1654659932057-5163eb80289d?auto=format&fit=crop&w=320&q=80',
};

export function PlantIcon({ id }: { id: PlantId }) {
  const [failed, setFailed] = useState(false);
  const src = PLANT_IMAGE_MAP[id];

  if (!src || failed) {
    return <MaterialIcon name="eco" size={22} className="text-accent-text" />;
  }

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      aria-hidden="true"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover rounded-[10px]"
    />
  );
}

export function SunIcon() {
  return <MaterialIcon name="wb_sunny" size={14} filled />;
}

export function PartialShadeIcon() {
  return <MaterialIcon name="partly_cloudy_day" size={14} filled />;
}
