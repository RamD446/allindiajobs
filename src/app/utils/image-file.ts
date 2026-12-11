export const MAX_IMAGE_DATA_LENGTH = 20 * 1024;

interface ImageCompressionOptions {
  maxDataLength: number;
  maxDimension: number;
  initialQuality: number;
  minimumQuality: number;
}

export function compressImageFile(file: File, options?: ImageCompressionOptions): Promise<string> {
  if (!file.type.startsWith('image/')) {
    return Promise.reject(new Error('Choose an image file.'));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read the image.'));
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Unable to read the image.'));
        return;
      }
      const original = reader.result;
      const image = new Image();
      image.onerror = () => reject(new Error('Unable to open the image.'));
      image.onload = () => {
        const maxDataLength = options?.maxDataLength ?? MAX_IMAGE_DATA_LENGTH;
        const maxDimension = options?.maxDimension ?? 1000;
        const largestDimension = Math.max(image.width, image.height);
        if (!image.width || !image.height) {
          reject(new Error('Unable to process the image.'));
          return;
        }
        if (options && ['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type) &&
            original.length <= maxDataLength && largestDimension <= maxDimension) {
          resolve(original);
          return;
        }
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context || !image.width || !image.height) {
          reject(new Error('Unable to process the image.'));
          return;
        }

        const scale = Math.min(1, maxDimension / largestDimension);
        let width = Math.max(1, Math.round(image.width * scale));
        let height = Math.max(1, Math.round(image.height * scale));
        let quality = options?.initialQuality ?? 0.75;
        const minimumQuality = options?.minimumQuality ?? 0.35;
        let mimeType = file.type === 'image/png' || (options && file.type !== 'image/jpeg') ? 'image/png' : 'image/jpeg';
        try {
          for (let attempt = 0; attempt < 20; attempt++) {
            canvas.width = width;
            canvas.height = height;
            context.drawImage(image, 0, 0, width, height);
            const result = canvas.toDataURL(mimeType, quality);
            if (result.length <= maxDataLength) {
              resolve(result);
              return;
            }
            if (options && mimeType === 'image/png') {
              const webp = canvas.toDataURL('image/webp', quality);
              if (webp.startsWith('data:image/webp;')) {
                if (webp.length <= maxDataLength) {
                  resolve(webp);
                  return;
                }
                mimeType = 'image/webp';
              }
            }
            if ((mimeType !== 'image/png' || !options) && quality > minimumQuality) quality = Math.max(minimumQuality, quality - 0.1);
            else {
              width = Math.max(1, Math.round(width * 0.8));
              height = Math.max(1, Math.round(height * 0.8));
            }
          }
          reject(new Error('Unable to process this image. Try a different image.'));
        } catch {
          reject(new Error('Unable to process the image.'));
        }
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
