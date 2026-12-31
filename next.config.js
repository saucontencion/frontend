/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    // Expone la URL del backend al bundle cliente (Socket.IO) sin usar el
    // prefijo NEXT_PUBLIC_ en las variables de entorno del hosting.
    NEXT_PUBLIC_BACKEND_URL: process.env.BACKEND_URL ?? "",
  },
};

module.exports = nextConfig;