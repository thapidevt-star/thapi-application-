import { memo, useMemo } from 'react';
import Svg, { Circle, G } from 'react-native-svg';

export interface DottedGlobeProps {
  size: number;
  color: string;
  opacity?: number;
  rotation?: number;
  step?: number;
  maxDotRadius?: number;
}

function DottedGlobeImpl({
  size,
  color,
  opacity = 0.9,
  rotation = -18,
  step = 11,
  maxDotRadius = 1.7,
}: DottedGlobeProps) {
  const dots = useMemo(() => {
    const radius = size / 2;
    const centre = size / 2;
    const toRadians = Math.PI / 180;
    const spin = rotation * toRadians;

    const points: { x: number; y: number; r: number; o: number }[] = [];

    for (let lat = -78; lat <= 78; lat += step) {
      const latRad = lat * toRadians;
      const cosLat = Math.cos(latRad);

      const lonStep = Math.min(40, step / Math.max(cosLat, 0.18));

      for (let lon = -180; lon < 180; lon += lonStep) {
        const lonRad = lon * toRadians + spin;

        const z = cosLat * Math.cos(lonRad);
        if (z <= 0.02) continue;

        const x = centre + radius * cosLat * Math.sin(lonRad) * 0.94;
        const y = centre - radius * Math.sin(latRad) * 0.94;

        points.push({
          x,
          y,
          r: maxDotRadius * (0.32 + 0.68 * z),
          o: opacity * (0.22 + 0.78 * z),
        });
      }
    }

    return points;
  }, [maxDotRadius, opacity, rotation, size, step]);

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <G>
        {dots.map((dot, index) => (
          <Circle key={index} cx={dot.x} cy={dot.y} r={dot.r} fill={color} opacity={dot.o} />
        ))}
      </G>
    </Svg>
  );
}

export const DottedGlobe = memo(DottedGlobeImpl);
