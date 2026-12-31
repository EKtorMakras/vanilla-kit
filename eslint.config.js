import js from "@eslint/js";
import globals from "globals";
import jsonc from "eslint-plugin-jsonc";
import prettier from "eslint-config-prettier";
export default [
    { ignores: ["dist/**", "node_modules/**"] },
    js.configs.recommended,
    ...jsonc.configs["flat/recommended-with-jsonc"],
    {
        files: ["**/*.{js,mjs}"],
        languageOptions: { ecmaVersion: "latest", sourceType: "module" },
        rules: {
            "no-unused-vars": [
                "error",
                { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" },
            ],
            "no-cond-assign": ["error", "always"],
            eqeqeq: "error",
            "prefer-const": "error",
        },
    },
    { files: ["src/js/**/*.js", "playground/**/*.js"], languageOptions: { globals: globals.browser } },
    {
        files: ["*.config.js", "scripts/**/*.js", "tests/**/*.mjs", "**/*.test.js"],
        languageOptions: { globals: globals.node },
    },
    prettier,
];
