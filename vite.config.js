import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
export default defineConfig({
    root: fileURLToPath(new URL("./playground", import.meta.url)),
    base: "./",
    build: { outDir: "../dist", emptyOutDir: true },
    server: { port: 5173 },
});
