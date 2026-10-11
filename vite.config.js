import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

// @ → src/ (the library), ~ → the repository root. vitest.config.js uses the same aliases.
export const alias = {
    "@": fileURLToPath(new URL("./src", import.meta.url)),
    "~": fileURLToPath(new URL(".", import.meta.url)),
};

export default defineConfig({
    root: fileURLToPath(new URL("./playground", import.meta.url)),
    base: "./",
    resolve: { alias },
    build: { outDir: "../dist", emptyOutDir: true },
    server: { port: 5173 },
});
