/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",   // می‌سازه به یک پوشه استاتیک ساده (out/) — مناسب Cloudflare Pages
  images: {
    unoptimized: true, // چون export استاتیکه، بهینه‌سازی خودکار عکس Next غیرفعال می‌شه
  },
};

module.exports = nextConfig;
