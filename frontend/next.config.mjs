/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['res.cloudinary.com', 'cloudinary.com'],
  },
  allowedDevOrigins: ['192.168.18.167'],
  // Allow model-viewer web component
  reactStrictMode: false,
};

export default nextConfig;
