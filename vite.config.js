import tailwind from "@tailwindcss/vite";
export default {
  plugins: [tailwind()],
  base: "./",
  build: { assetsInlineLimit: 12000000, chunkSizeWarningLimit: 15000 },
};
