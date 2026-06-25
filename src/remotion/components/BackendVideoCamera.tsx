export type SourceRect = { x: number; y: number; width: number; height: number };

export type CameraTarget = {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
};

export type CameraTransform = {
  scale: number;
  translateX: number;
  translateY: number;
  focusName?: string;
  target?: CameraTarget;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export const expandRect = (
  rect: SourceRect | null | undefined,
  padding: { top: number; right: number; bottom: number; left: number },
): SourceRect | null => {
  if (!rect) return null;
  return {
    x: rect.x - padding.left,
    y: rect.y - padding.top,
    width: rect.width + padding.left + padding.right,
    height: rect.height + padding.top + padding.bottom,
  };
};

export const calculateCameraTransform = ({
  focusRect,
  sourceWidth,
  sourceHeight,
  target,
  minScale,
  maxScale,
  forcedScale,
  focusName,
}: {
  focusRect?: SourceRect | null;
  sourceWidth: number;
  sourceHeight: number;
  target: CameraTarget;
  minScale: number;
  maxScale: number;
  forcedScale?: number;
  focusName?: string;
}): CameraTransform => {
  if (!focusRect || forcedScale !== undefined) {
    const scale = forcedScale ?? minScale;
    return {
      scale,
      translateX: target.centerX - (sourceWidth / 2) * scale,
      translateY: target.centerY - (sourceHeight / 2) * scale,
      focusName,
      target,
    };
  }

  const rectCenterX = focusRect.x + focusRect.width / 2;
  const rectCenterY = focusRect.y + focusRect.height / 2;
  const scaleX = target.width / focusRect.width;
  const scaleY = target.height / focusRect.height;
  const scale = clamp(Math.min(scaleX, scaleY), minScale, maxScale);

  return {
    scale,
    translateX: target.centerX - rectCenterX * scale,
    translateY: target.centerY - rectCenterY * scale,
    focusName,
    target,
  };
};

export const mapRectToViewport = (
  rect: SourceRect | null | undefined,
  camera: CameraTransform,
  viewportTop = 180,
) => {
  if (!rect) return null;
  return {
    x: rect.x * camera.scale + camera.translateX,
    y: rect.y * camera.scale + camera.translateY + viewportTop,
    width: rect.width * camera.scale,
    height: rect.height * camera.scale,
  };
};
