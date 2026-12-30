/**
 * Commit message rules (Conventional Commits), checked by the commit-msg hook.
 * The title is short, anything longer goes in the description.
 */
export default {
    extends: ["@commitlint/config-conventional"],
    rules: {
        // The preset's prefixes, plus "temp" for work in progress
        "type-enum": [
            2,
            "always",
            ["build", "chore", "ci", "docs", "feat", "fix", "perf", "refactor", "revert", "style", "temp", "test"],
        ],
        "header-max-length": [2, "always", 100],
        // Any casing after the prefix, so names like SCSS or CrDialog are fine
        "subject-case": [0],
        // The description has no limits
        "body-max-line-length": [0],
        "footer-max-line-length": [0],
    },
};
