import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

export interface ImageDiffResult {
  ratio: number;
  diffPixels: number;
  width: number;
  height: number;
  diff: Buffer;
}

function crop(source: PNG, width: number, height: number): PNG {
  const output = new PNG({ width, height });
  const offsetX = Math.floor((source.width - width) / 2);
  const offsetY = Math.floor((source.height - height) / 2);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const from = ((y + offsetY) * source.width + (x + offsetX)) * 4;
      const to = (y * width + x) * 4;
      output.data[to] = source.data[from];
      output.data[to + 1] = source.data[from + 1];
      output.data[to + 2] = source.data[from + 2];
      output.data[to + 3] = source.data[from + 3];
    }
  }
  return output;
}

/** 将半透明设计图层合成到给定背景上，得到不透明参考图。 */
export function compositeOverBackground(design: PNG, background: PNG, width: number, height: number): PNG {
  const bg = crop(background, width, height);
  const out = new PNG({ width, height });
  const designCropped = crop(design, width, height);
  for (let i = 0; i < out.data.length; i += 4) {
    const alpha = designCropped.data[i + 3] / 255;
    out.data[i] = Math.round(designCropped.data[i] * alpha + bg.data[i] * (1 - alpha));
    out.data[i + 1] = Math.round(designCropped.data[i + 1] * alpha + bg.data[i + 1] * (1 - alpha));
    out.data[i + 2] = Math.round(designCropped.data[i + 2] * alpha + bg.data[i + 2] * (1 - alpha));
    out.data[i + 3] = 255;
  }
  return out;
}

/**
 * 带背景参考的比对：设计半透明层先合成到页面背景，再与实现截图比较。
 * 阈值与像素判定规则与 comparePngImages 相同，仅修正半透明参考的合成口径。
 */
export function compareWithBackground(designBuffer: Buffer, actualBuffer: Buffer, backgroundBuffer: Buffer): ImageDiffResult {
  const designSource = PNG.sync.read(designBuffer);
  const actualSource = PNG.sync.read(actualBuffer);
  const backgroundSource = PNG.sync.read(backgroundBuffer);
  if (Math.abs(designSource.width - actualSource.width) > 4 || Math.abs(designSource.height - actualSource.height) > 4) {
    throw new Error('Image dimensions differ by more than 4px renderer edge allowance');
  }
  const width = Math.min(designSource.width, actualSource.width);
  const height = Math.min(designSource.height, actualSource.height);
  const reference = compositeOverBackground(designSource, backgroundSource, width, height);
  const actual = crop(actualSource, width, height);
  const diff = new PNG({ width, height });
  const diffPixels = pixelmatch(reference.data, actual.data, diff.data, width, height, { threshold: 0.1 });
  return { ratio: width * height ? diffPixels / (width * height) : 1, diffPixels, width, height, diff: PNG.sync.write(diff) };
}

export function comparePngImages(designBuffer: Buffer, actualBuffer: Buffer): ImageDiffResult {
  const designSource = PNG.sync.read(designBuffer);
  const actualSource = PNG.sync.read(actualBuffer);
  if (Math.abs(designSource.width - actualSource.width) > 4 || Math.abs(designSource.height - actualSource.height) > 4) {
    throw new Error('Image dimensions differ by more than 4px renderer edge allowance');
  }
  const width = Math.min(designSource.width, actualSource.width);
  const height = Math.min(designSource.height, actualSource.height);
  const design = crop(designSource, width, height);
  const actual = crop(actualSource, width, height);
  for (let index = 0; index < design.data.length; index += 4) {
    if (design.data[index + 3] < 128) {
      design.data[index] = actual.data[index];
      design.data[index + 1] = actual.data[index + 1];
      design.data[index + 2] = actual.data[index + 2];
      design.data[index + 3] = actual.data[index + 3];
    }
  }
  const diff = new PNG({ width, height });
  const diffPixels = pixelmatch(design.data, actual.data, diff.data, width, height, { threshold: 0.1 });
  return { ratio: width * height ? diffPixels / (width * height) : 1, diffPixels, width, height, diff: PNG.sync.write(diff) };
}
