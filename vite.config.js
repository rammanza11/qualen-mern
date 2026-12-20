import tailwind from "@tailwindcss/vite";
export default {
  root: "client",
  plugins: [tailwind()],
  build: { outDir: "../dist", emptyOutDir: true },
  server: { proxy: { "/api": "http://127.0.0.1:3000" } },
};
