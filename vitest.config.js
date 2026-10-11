import { defineConfig } from "vitest/config";
export default defineConfig({
    test: {
        include: ["src/**/*.test.js", "scss/**/*.test.js", "tests/**/*.test.js", "playground/**/*.test.js"],
        environment: "node",
        // Sass compiles are CPU-bound; a busy machine must not turn them into false failures.
        testTimeout: 20_000,
        restoreMocks: true,
        coverage: { provider: "v8", include: ["src/js/**/*.js"], exclude: ["**/*.test.js"] },
    },
});
