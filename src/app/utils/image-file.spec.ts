import { vi } from 'vitest';
import { compressImageFile } from './image-file';

describe('thumbnail image processing', () => {
  const options = {
    maxDataLength: 4 * 1024 * 1024, maxDimension: 1920,
    initialQuality: 0.9, minimumQuality: 0.7
  };

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function stubReaderAndImage(data: string): void {
    vi.stubGlobal('FileReader', class {
      result = data;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      readAsDataURL(): void { this.onload?.(); }
    });
    vi.stubGlobal('Image', class {
      width = 1600;
      height = 900;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) { queueMicrotask(() => this.onload?.()); }
    });
  }

  it('keeps an existing clear image instead of recompressing it to 20 KB', async () => {
    const data = 'data:image/jpeg;base64,' + 'a'.repeat(30000);
    stubReaderAndImage(data);
    const canvas = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL');
    expect(await compressImageFile(new File(['image'], 'job.jpg', { type: 'image/jpeg' }), options)).toBe(data);
    expect(canvas).not.toHaveBeenCalled();
  });

  it('converts an oversized PNG to WebP without shrinking it unnecessarily', async () => {
    stubReaderAndImage('data:image/png;base64,' + 'a'.repeat(options.maxDataLength));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: vi.fn() } as unknown as CanvasRenderingContext2D);
    const widths: number[] = [];
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(function (this: HTMLCanvasElement, type?: string) {
      widths.push(this.width);
      return type === 'image/webp' ? 'data:image/webp;base64,YWJj' : 'a'.repeat(options.maxDataLength + 1);
    });
    await expect(compressImageFile(new File(['image'], 'job.png', { type: 'image/png' }), options))
      .resolves.toBe('data:image/webp;base64,YWJj');
    expect(widths).toEqual([1600, 1600]);
  });

  it('resizes an oversized PNG if WebP encoding is unavailable', async () => {
    stubReaderAndImage('data:image/png;base64,' + 'a'.repeat(options.maxDataLength));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: vi.fn() } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(function (this: HTMLCanvasElement) {
      return this.width <= 819 ? 'data:image/png;base64,YWJj' : 'data:image/png;base64,' + 'a'.repeat(options.maxDataLength);
    });
    await expect(compressImageFile(new File(['image'], 'job.png', { type: 'image/png' }), options))
      .resolves.toBe('data:image/png;base64,YWJj');
  });
});
