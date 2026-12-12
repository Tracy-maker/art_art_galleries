/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {protocol: "https", hostname: "i.ibb.co"},
      {protocol: "https", hostname: "cdn.sanity.io"},
    ],
  },
};
