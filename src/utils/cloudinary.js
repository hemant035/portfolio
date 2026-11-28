const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'hichbfhn';

/**
 * Builds an optimized Cloudinary delivery URL with automatic format (AVIF/WebP)
 * and automatic quality compression.
 */
export function getCloudinaryImageUrl(assetOrUrl, options = {}) {
  const { width = 900, height, crop = 'limit', gravity } = options;

  const transforms = ['f_auto', 'q_auto'];
  if (width) transforms.push(`w_${width}`);
  if (height) transforms.push(`h_${height}`);
  if (crop) transforms.push(`c_${crop}`);
  if (gravity) transforms.push(`g_${gravity}`);
  const transformSegment = transforms.join(',');

  if (!assetOrUrl) return '';

  const rawUrl = typeof assetOrUrl === 'string' ? assetOrUrl : assetOrUrl.secureUrl;

  if (rawUrl && rawUrl.includes('/image/upload/')) {
    return rawUrl.replace('/image/upload/', `/image/upload/${transformSegment}/`);
  }

  if (typeof assetOrUrl === 'object' && assetOrUrl.publicId) {
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${transformSegment}/${assetOrUrl.publicId}`;
  }

  return rawUrl || '';
}
