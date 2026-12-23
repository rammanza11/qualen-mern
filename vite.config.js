import tailwind from "@tailwindcss/vite";
export default {
  root: "client",
  plugins: [tailwind()],
  build: { outDir: "../dist", emptyOutDir: true },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: { "/api": "http://127.0.0.1:3000" },
  },
};
