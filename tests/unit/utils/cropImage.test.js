import { describe, it, expect, vi, afterEach } from 'vitest';

import getCroppedImage from '../../../src/utils/cropImage';

function stubImage({ triggerError = false } = {}) {
  const instances = [];
  class FakeImage {
    constructor() {
      this.listeners = {};
      this.attributes = {};
      instances.push(this);
    }

    addEventListener(type, callback) {
      this.listeners[type] = callback;
    }

    setAttribute(name, value) {
      this.attributes[name] = value;
    }

    set src(value) {
      this._src = value;
      if (triggerError) {
        this.listeners.error?.(new Error('image failed'));
      } else {
        this.listeners.load?.();
      }
    }

    get src() {
      return this._src;
    }
  }

  vi.stubGlobal('Image', FakeImage);
  return instances;
}

function stubCanvas({ context = { drawImage: vi.fn() }, blob = { size: 10 }, toBlobNull = false } = {}) {
  const canvas = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => context),
    toBlob: vi.fn((callback) => {
      callback(toBlobNull ? null : blob);
    }),
  };
  vi.stubGlobal('document', { createElement: vi.fn(() => canvas) });
  return { canvas, context };
}

describe('getCroppedImage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('menggambar crop ke canvas dan resolve blob JPEG', async () => {
    const images = stubImage();
    const blob = { size: 42 };
    const { canvas, context } = stubCanvas({ blob });
    const pixelCrop = { x: 1, y: 2, width: 100, height: 50 };

    const result = await getCroppedImage('foto.jpg', pixelCrop);

    expect(result).toBe(blob);
    expect(images).toHaveLength(1);
    expect(images[0].src).toBe('foto.jpg');
    expect(images[0].attributes.crossOrigin).toBe('anonymous');
    expect(canvas.width).toBe(100);
    expect(canvas.height).toBe(50);
    expect(context.drawImage).toHaveBeenCalledWith(images[0], 1, 2, 100, 50, 0, 0, 100, 50);
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', 0.92);
  });

  it('reject saat image error', async () => {
    stubImage({ triggerError: true });
    stubCanvas();

    await expect(getCroppedImage('rusak.jpg', { x: 0, y: 0, width: 10, height: 10 })).rejects.toThrow(
      'image failed'
    );
  });

  it('reject saat canvas context tidak tersedia', async () => {
    stubImage();
    stubCanvas({ context: null });

    await expect(getCroppedImage('foto.jpg', { x: 0, y: 0, width: 10, height: 10 })).rejects.toThrow(
      'Canvas context is not available'
    );
  });

  it('reject saat toBlob menghasilkan null', async () => {
    stubImage();
    stubCanvas({ toBlobNull: true });

    await expect(getCroppedImage('foto.jpg', { x: 0, y: 0, width: 10, height: 10 })).rejects.toThrow(
      'Failed to crop image'
    );
  });
});
