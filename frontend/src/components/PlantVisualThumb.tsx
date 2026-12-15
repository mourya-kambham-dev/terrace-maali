import { useState } from 'react';
import { PLANT_VISUALS } from '../data/plantPhotos';
import { PlantIcon } from './BrandMark';

interface PlantVisualThumbProps {
  plantId: string;
  plantName: string;
  className?: string;
  roundedClass?: string;
}

export function PlantVisualThumb({
  plantId,
  plantName,
  className = 'w-12 h-12',
  roundedClass = 'rounded-xl',
}: PlantVisualThumbProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const visual = PLANT_VISUALS[plantId];

  if (!visual || imgFailed) {
    return (
      <div
        className={`${className} ${roundedClass} bg-gradient-to-br ${
          visual?.accentBg ?? 'from-primary/15 to-secondary/15'
        } border border-border flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <PlantIcon id={plantId} />
      </div>
    );
  }

  return (
    <div
      className={`${className} ${roundedClass} relative overflow-hidden border border-border bg-raised shrink-0`}
    >
      <img
        src={visual.photoUrl}
        alt={plantName}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    </div>
  );
}
