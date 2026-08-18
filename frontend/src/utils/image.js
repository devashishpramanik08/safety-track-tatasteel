/**
 * Formats uploaded image/photo URLs.
 * If photoUrl is relative (e.g. '/uploads/incident-123.jpg'), prefixes it with the backend server domain.
 */
export const getPhotoUrl = (photoUrl) => {
  if (!photoUrl) return null;
  if (photoUrl.startsWith('http://') || photoUrl.startsWith('https://') || photoUrl.startsWith('data:')) {
    return photoUrl;
  }
  const envUrl = import.meta.env.VITE_API_URL;
  let serverBase = 'http://localhost:5000';
  if (envUrl) {
    serverBase = envUrl.replace(/\/api\/?$/, '').replace(/\/$/, '');
  }
  const normalizedPath = photoUrl.startsWith('/') ? photoUrl : `/${photoUrl}`;
  return `${serverBase}${normalizedPath}`;
};
