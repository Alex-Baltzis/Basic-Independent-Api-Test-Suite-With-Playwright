import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import json from "@eslint/json";
import { defineConfig } from "eslint/config";
import playwright from "eslint-plugin-playwright"; 


export default defineConfig([
  { files: ["**/*.{js,mjs,cjs,ts}"], plugins: { js }, extends: ["js/recommended"] },
  { files: ["**/*.{js,mjs,cjs,ts}"], languageOptions: { globals: {...globals.browser, ...globals.node} } },
  tseslint.configs.recommended,
  { files: ["**/*.json"], plugins: { json }, language: "json/json", extends: ["json/recommended"] },
  {
    files: ['**/*.{spec,test}.{ts,js}', 'tests/**/*.ts'],
    plugins: { playwright },
    rules: {
      ...playwright.configs['playwright-test'].rules,
    },
  },
  {
    ignores: ["dist/", "node_modules/", "build/", "coverage/", 'package-lock.json', 'package.json'],
  },
]);