import { memo, useMemo } from 'react';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

export interface WaveTextureProps {
  width: number;
  height: number;
  color: string;
  lines?: number;
  radius?: number;
  opacity?: number;
}

function WaveTextureImpl({
  width,
  height,
  color,
  lines = 14,
  radius = 28,
  opacity = 1,
}: WaveTextureProps) {
  const paths = useMemo(() => {
    const result: { d: string; o: number; w: number }[] = [];

    const focusX = width * 1.02;
    const focusY = -height * 0.18;

    for (let index = 0; index < lines; index += 1) {
      const t = index / (lines - 1);
      const spread = height * (0.22 + t * 1.5);
      const sag = height * (0.1 + t * 0.42);

      const startX = focusX;
      const startY = focusY + spread;

      const endX = focusX - width * (0.5 + t * 1.15);
      const endY = focusY - height * 0.05;

      const c1x = focusX - width * (0.08 + t * 0.22);
      const c1y = startY + sag * 0.55;

      const c2x = focusX - width * (0.34 + t * 0.7);
      const c2y = endY + spread * 0.62;

      result.push({
        d: `M ${startX.toFixed(2)} ${startY.toFixed(2)} C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${endX.toFixed(2)} ${endY.toFixed(2)}`,
        o: (0.5 - t * 0.34) * opacity,
        w: 1.5 - t * 0.55,
      });
    }

    return result;
  }, [height, lines, opacity, width]);

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Defs>
        <ClipPath id="waveClip">
          <Rect x={0} y={0} width={width} height={height} rx={radius} ry={radius} />
        </ClipPath>
      </Defs>
      <G clipPath="url(#waveClip)">
        {paths.map((path, index) => (
          <Path
            key={index}
            d={path.d}
            stroke={color}
            strokeWidth={path.w}
            strokeOpacity={path.o}
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </G>
    </Svg>
  );
}

export const WaveTexture = memo(WaveTextureImpl);
