const isGitHubPages = process.env.GITHUB_PAGES === 'true';
const isVercel = Boolean(process.env.VERCEL);
const repoName = 'Premium-Portfoilo-Client';

const nextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  ...(isGitHubPages
    ? {
        output: 'export',
        trailingSlash: true,
        basePath: `/${repoName}`,
        assetPrefix: `/${repoName}/`,
        images: {
          unoptimized: true,
          remotePatterns: [
            { protocol: 'https', hostname: 'res.cloudinary.com' },
            { protocol: 'https', hostname: 'images.unsplash.com' },
            { protocol: 'https', hostname: 'animated-portfolio-server-production.up.railway.app' },
            { protocol: 'https', hostname: 'animated-portfolio-server-1.onrender.com' },
          ],
        },
      }
    : !isVercel
    ? {
        output: 'export',
        trailingSlash: true,
        images: {
          unoptimized: true,
          remotePatterns: [
            { protocol: 'https', hostname: 'res.cloudinary.com' },
            { protocol: 'https', hostname: 'images.unsplash.com' },
            { protocol: 'https', hostname: 'animated-portfolio-server-production.up.railway.app' },
            { protocol: 'https', hostname: 'animated-portfolio-server-1.onrender.com' },
          ],
        },
      }
    : {
        images: {
          remotePatterns: [
            { protocol: 'https', hostname: 'res.cloudinary.com' },
            { protocol: 'https', hostname: 'images.unsplash.com' },
            { protocol: 'https', hostname: 'animated-portfolio-server-production.up.railway.app' },
            { protocol: 'https', hostname: 'animated-portfolio-server-1.onrender.com' },
          ],
        },
      }),
};

export default nextConfig;
