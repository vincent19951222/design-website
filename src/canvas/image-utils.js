export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result));
    reader.addEventListener('error', () => reject(new Error('Failed to read image data.')));
    reader.readAsDataURL(blob);
  });
}

export async function compressImageFile(
  file,
  { maxEdge = 1600, quality = 0.82 } = {},
) {
  if (!file?.type?.startsWith('image/')) {
    throw new Error('Please choose an image file.');
  }

  let bitmap;
  let objectUrl;
  try {
    let source;
    try {
      bitmap = await createImageBitmap(file);
      source = bitmap;
    } catch {
      objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.src = objectUrl;
      await image.decode();
      source = image;
    }

    const sourceWidth = source.width || source.naturalWidth;
    const sourceHeight = source.height || source.naturalHeight;
    const scale = Math.min(1, maxEdge / Math.max(sourceWidth, sourceHeight));
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image canvas is unavailable.');
    context.drawImage(source, 0, 0, width, height);

    const compressed = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Image compression produced no output.'));
        },
        'image/webp',
        quality,
      );
    });
    return await blobToDataUrl(compressed);
  } catch (error) {
    throw new Error(`Failed to process image: ${error.message}`);
  } finally {
    bitmap?.close();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}
