const js = require("@eslint/js");
const globals = require("globals");
const {FlatCompat} = require("@eslint/eslintrc");

const compat = new FlatCompat({baseDirectory: __dirname});

module.exports = [
  {
    ignores: ["node_modules/**"],
  },
  js.configs.recommended,
  ...compat.extends("google"),
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "commonjs",
      globals: {
        ...globals.node,
      },
    },
    rules: {
      "quotes": ["error", "double"],
      // Removed from ESLint core; eslint-config-google still references them.
      "valid-jsdoc": "off",
      "require-jsdoc": "off",
    },
  },
];
