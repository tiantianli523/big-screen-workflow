import React, { CSSProperties, PropsWithChildren, useEffect, useState } from 'react';
import { calculateStageScale, DESIGN_HEIGHT, DESIGN_WIDTH, StageMode } from '../utils/scale';

export function ScaleStage({ children, mode = 'stretch' }: PropsWithChildren<{ mode?: StageMode }>) {
  const [scale, setScale] = useState(() => calculateStageScale(window.innerWidth, window.innerHeight, mode));
  useEffect(() => {
    const resize = () => setScale(calculateStageScale(window.innerWidth, window.innerHeight, mode));
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [mode]);
  const stretched = mode === 'stretch';
  const stage: CSSProperties = {
    position: 'absolute', left: stretched ? 0 : '50%', top: stretched ? 0 : '50%',
    width: DESIGN_WIDTH, height: DESIGN_HEIGHT,
    transform: stretched
      ? `scale(${scale.scaleX}, ${scale.scaleY})`
      : `translate(-50%, -50%) scale(${scale.scaleX})`,
    transformOrigin: stretched ? '0 0' : 'center center',
  };
  return <div className="viewport"><div className="design-stage" style={stage}>{children}</div></div>;
}
