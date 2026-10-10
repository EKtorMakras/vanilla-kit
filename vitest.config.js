import { defineConfig } from "vitest/config";
export default defineConfig({
    test: {
        include: ["src/**/*.test.js", "scss/**/*.test.js", "tests/**/*.test.js", "playground/**/*.test.js"],
        environment: "node",
        restoreMocks: true,
        coverage: { provider: "v8", include: ["src/js/**/*.js"], exclude: ["**/*.test.js"] },
    },
});
