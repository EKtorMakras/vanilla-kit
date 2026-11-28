/**
 * Pre-commit checks on staged files only, so a commit stays fast.
 * - ESLint fixes what it can and fails on anything left.
 * - Prettier formats every file type it knows.
 */
export default {
    "*.{js,mjs,json,jsonc,json5}": "eslint --fix --max-warnings 0",
    "*": "prettier --write --ignore-unknown",
};
