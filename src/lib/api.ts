import axios from 'axios';

const getNormalizedApiUrl = (): string => {
  const rawUrl = process.env.NEXT_PUBLIC_API_URL || 'https://animated-portfolio-server-1.onrender.com/api';
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

export const API_BASE_URL = getNormalizedApiUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // 60 seconds to safely handle Render cold-start without dropping connection
});

// Automatic Auth & Dynamic BaseURL Interceptor
api.interceptors.request.use(
  (config) => {
    config.baseURL = API_BASE_URL;

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('admin_token');
      const key = localStorage.getItem('admin_cv_key') || 'samim5669';

      // Always attach x-admin-key as standard fallback for admin routes
      if (key) {
        config.headers['x-admin-key'] = key;
      }

      // Attach JWT token if valid
      if (token && token.startsWith('eyJ')) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } else {
      config.headers['x-admin-key'] = 'samim5669';
    }

    // When uploading FormData (multipart/form-data), remove Content-Type so browser sets boundary automatically
    if (config.data instanceof FormData) {
      if (config.headers) {
        delete config.headers['Content-Type'];
        delete config.headers['content-type'];
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Automatic Retry Interceptor: handles Render cold-starts (timeouts/502/503/network drops) & 401 token invalidation
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (!config || (config._retryCount && config._retryCount >= 2)) {
      return Promise.reject(error);
    }

    // If 401 Unauthorized: Stale JWT expired, clear it and retry using master key
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const currentToken = localStorage.getItem('admin_token');
      if (currentToken) {
        localStorage.removeItem('admin_token');
        if (config.headers) {
          delete config.headers.Authorization;
          config.headers['x-admin-key'] = localStorage.getItem('admin_cv_key') || 'samim5669';
        }
        config._retryCount = (config._retryCount || 0) + 1;
        return api(config);
      }
    }

    // Check for transient network error or server wake-up delay
    const isColdStartOrNetworkError =
      error.message === 'Network Error' ||
      error.code === 'ECONNABORTED' ||
      (error.response && [502, 503, 504].includes(error.response.status));

    if (isColdStartOrNetworkError) {
      config._retryCount = (config._retryCount || 0) + 1;
      // Wait 2.5s for Render container to finish waking up, then retry
      await new Promise((resolve) => setTimeout(resolve, 2500));
      return api(config);
    }

    return Promise.reject(error);
  }
);

/**
 * Silently warms up the Render backend in the background.
 */
export const warmUpBackend = () => {
  if (typeof window !== 'undefined') {
    api.get('/health').catch(() => {});
  }
};

export default api;

export const KNOWN_PROJECT_COVERS: Array<{ pattern: RegExp; path: string }> = [
  { pattern: /meal[-_ ]?manager|download_1787855/i, path: 'https://res.cloudinary.com/shamcloud/image/upload/v1791194969/samim_portfolio/projects/nabdyl54rqb0rbsprtkn.jpg' },
  { pattern: /school[-_ ]?sphere|front_1788450/i, path: 'https://res.cloudinary.com/shamcloud/image/upload/v1791194971/samim_portfolio/projects/bjn0dtcamlllbzh147pl.jpg' },
  { pattern: /invoice[-_ ]?flow|dashboard_one_1789015/i, path: 'https://res.cloudinary.com/shamcloud/image/upload/v1791194972/samim_portfolio/projects/klxlgfuthqby4thqpun8.jpg' },
  { pattern: /ecospark|screenshot_2026-10-04/i, path: 'https://res.cloudinary.com/shamcloud/image/upload/v1791194973/samim_portfolio/projects/bmtmpesodqs4uojo1wf7.jpg' },
  { pattern: /dhaka[-_ ]?tesla|tesla_hero_1791057/i, path: 'https://res.cloudinary.com/shamcloud/image/upload/v1791194974/samim_portfolio/projects/zgznfthdbguyxnnza0ns.jpg' },
  { pattern: /planora|hero-event_1791147/i, path: 'https://res.cloudinary.com/shamcloud/image/upload/v1791194975/samim_portfolio/projects/fqh2zq9b7qfygb6mdby1.jpg' },
  { pattern: /safus/i, path: 'https://res.cloudinary.com/shamcloud/image/upload/v1786216598/samim_portfolio/jrlulyegpm6lvvgu1xvt.jpg' },
  { pattern: /parcelgo/i, path: 'https://res.cloudinary.com/shamcloud/image/upload/v1786216965/samim_portfolio/nedwrqoqxowyj98kkzsq.png' },
  { pattern: /legal[-_ ]?ease|hero[-_ ]?legal/i, path: 'https://res.cloudinary.com/shamcloud/image/upload/v1791458354/samim_portfolio/projects/legalease_cover.jpg' }
];

/**
 * Returns a high-resolution, verified cover asset for known projects.
 */
export const getProjectFallbackCover = (identifier?: string | null): string => {
  if (!identifier) return '/dark_villain_frames_24fps_high_quality/frame_0001.jpg';
  for (const item of KNOWN_PROJECT_COVERS) {
    if (item.pattern.test(identifier)) {
      return item.path;
    }
  }
  return '/dark_villain_frames_24fps_high_quality/frame_0001.jpg';
};

/**
 * Normalizes any image or asset URL.
 * Automatically resolves relative backend `/uploads/...` paths or project matches
 * to high-performance local edge assets or Cloudinary URLs.
 */
export const getAssetUrl = (
  url?: string | null,
  fallback: string = '/dark_villain_frames_24fps_high_quality/frame_0001.jpg',
  identifier?: string | null
): string => {
  // If identifier or url matches a known project asset, route directly to high-speed CDN/local asset
  const searchStr = `${url || ''} ${identifier || ''}`;
  for (const item of KNOWN_PROJECT_COVERS) {
    if (item.pattern.test(searchStr)) {
      // If the incoming URL is empty, null, or points to an ephemeral /uploads path, return verified asset
      if (!url || typeof url !== 'string' || !url.trim() || url.startsWith('/uploads')) {
        return item.path;
      }
    }
  }

  if (!url || typeof url !== 'string' || !url.trim()) {
    return identifier ? getProjectFallbackCover(identifier) : fallback;
  }
  const trimmed = url.trim();

  // If already absolute or local static path
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    (trimmed.startsWith('/') && !trimmed.startsWith('/uploads'))
  ) {
    return trimmed;
  }

  if (trimmed.startsWith('/uploads')) {
    // If identifier matched, it was already handled above. Otherwise fallback to backend host
    const backendOrigin = API_BASE_URL.replace(/\/api\/?$/, '');
    return `${backendOrigin}${trimmed}`;
  }

  return trimmed;
};



