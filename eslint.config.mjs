import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import react from "eslint-plugin-react";
import globals from "globals";

export default defineConfig([
  globalIgnores(["**/dist/", "**/coverage/", "**/.local/"]),
  {
    files: [
      "client/**/*.{js,jsx}",
      "mock/**/*.mjs",
      "server/**/*.mjs",
      "scripts/**/*.mjs",
      "eslint.config.mjs",
    ],
    extends: [js.configs.recommended],
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: { "no-unused-vars": ["error", { ignoreRestSiblings: true }] },
  },
  {
    files: ["client/src/**/*.{js,jsx}"],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { react },
    rules: { "react/jsx-uses-vars": "error" },
  },
  {
    files: [
      "client/tests/**/*.js",
      "client/vite.config.js",
      "mock/**/*.mjs",
      "server/**/*.mjs",
      "scripts/**/*.mjs",
      "eslint.config.mjs",
    ],
    languageOptions: { globals: globals.nodeBuiltin },
  },
]);
