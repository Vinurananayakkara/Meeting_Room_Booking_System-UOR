/**
 * Generate a placeholder image as a data URI (SVG)
 * This avoids external requests and works offline
 * 
 * @param {number} width - Image width in pixels
 * @param {number} height - Image height in pixels
 * @param {string} text - Optional text to display (defaults to dimensions)
 * @returns {string} Data URI for the placeholder image
 */
export const getPlaceholderImage = (width = 400, height = 300, text = null) => {
  const displayText = text || `${width}×${height}`;
  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#e5e7eb"/><text x="50%" y="50%" font-family="Arial, sans-serif" font-size="16" fill="#9ca3af" text-anchor="middle" dominant-baseline="middle">${displayText}</text></svg>`;
  
  // Use URL encoding instead of base64 for better compatibility
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

/**
 * Common placeholder sizes
 */
export const PLACEHOLDERS = {
  SMALL: (width = 150, height = 150) => getPlaceholderImage(width, height),
  MEDIUM: (width = 400, height = 300) => getPlaceholderImage(width, height),
  LARGE: (width = 800, height = 600) => getPlaceholderImage(width, height),
  AVATAR: () => getPlaceholderImage(150, 150, 'No Image'),
  HOTEL: () => getPlaceholderImage(400, 300, 'No Image'),
  HOTEL_LARGE: () => getPlaceholderImage(800, 600, 'No Image'),
};

