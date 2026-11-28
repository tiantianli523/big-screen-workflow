export const DESIGN_WIDTH = 1920;
export const DESIGN_HEIGHT = 1080;

export type StageMode = 'contain' | 'cover' | 'stretch';

export function calculateStageScale(viewportWidth: number, viewportHeight: number, mode: StageMode = 'stretch'): { scaleX: number; scaleY: number } {
  if (mode === 'stretch') {
    calculateScale(viewportWidth, viewportHeight);
    return { scaleX: viewportWidth / DESIGN_WIDTH, scaleY: viewportHeight / DESIGN_HEIGHT };
  }
  const scale = calculateScale(viewportWidth, viewportHeight, mode);
  return { scaleX: scale, scaleY: scale };
}

export function calculateScale(viewportWidth: number, viewportHeight: number, mode: 'contain' | 'cover' = 'contain'): number {
  if (!Number.isFinite(viewportWidth) || !Number.isFinite(viewportHeight) || viewportWidth <= 0 || viewportHeight <= 0) {
    throw new RangeError('Viewport dimensions must be positive finite numbers');
  }
  const widthRatio = viewportWidth / DESIGN_WIDTH;
  const heightRatio = viewportHeight / DESIGN_HEIGHT;
  return mode === 'cover' ? Math.max(widthRatio, heightRatio) : Math.min(widthRatio, heightRatio);
}
