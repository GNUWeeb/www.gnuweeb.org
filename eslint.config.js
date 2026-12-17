import globals from "globals";
import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import svelte from "eslint-plugin-svelte";
import ts from "typescript-eslint";

export default [
  { ignores: [".svelte-kit/**", "build/**", "dist/**", "package/**", "public/**"] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs.recommended,
  {
    files: ["**/*.svelte"],
    // Dynamic links point to external sites and media, outside the app router.
    rules: { "svelte/no-navigation-without-resolve": ["error", { ignoreLinks: true }] },
    languageOptions: { globals: globals.browser, parserOptions: { parser: ts.parser } }
  },
  prettier
];
