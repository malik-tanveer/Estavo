/**
 * Converts an uploaded image or small document into a compact Data URL
 * so it can be stored directly in Firestore without Firebase Storage.
 */

const MAX_IMAGE_DIM = 900;
const IMAGE_QUALITY = 0.72;
const MAX_DOC_BYTES = 450 * 1024; // 450 KB safe limit per Firestore document

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });
}

function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > MAX_IMAGE_DIM || height > MAX_IMAGE_DIM) {
          if (width >= height) {
            height = Math.round((height * MAX_IMAGE_DIM) / width);
            width = MAX_IMAGE_DIM;
          } else {
            width = Math.round((width * MAX_IMAGE_DIM) / height);
            height = MAX_IMAGE_DIM;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable for image compression.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', IMAGE_QUALITY);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not process the selected image.'));
    };

    img.src = objectUrl;
  });
}

export async function uploadFileToStorage(_folderPath, file) {
  if (!file) return '';
  if (file.type && file.type.startsWith('image/')) {
    return compressImageToDataUrl(file);
  }
  if (file.size > MAX_DOC_BYTES) {
    throw new Error(
      `"${file.name}" exceeds the 450 KB Firestore document limit. Please upload a smaller file or skip optional documents.`
    );
  }
  return readAsDataUrl(file);
}
