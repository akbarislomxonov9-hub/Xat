import { Lottie } from 'lottie-react';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

interface LottieSlotProps {
  src?: string;
  className?: string;
}

export default function LottieSlot({
  src = '/animations/bunny-hearts.json',
  className = 'h-12 w-12',
}: LottieSlotProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div aria-hidden="true" className={className}>
      <Lottie
        src={src}
        loop={!reducedMotion}
        autoplay={!reducedMotion}
        className="h-full w-full"
      />
    </div>
  );
}
