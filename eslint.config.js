// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,

  {
    ignores: ["dist/*", "src/legacyRouterApp/**"],

    rules: {
      "no-unused-vars": "warn",
      "no-console": "off",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      semi: ["error", "always"],
      // Existing authored and generated clinical content uses both quote styles.
      // Formatting is not a correctness gate; keep syntax and hooks checks enabled.
      quotes: "off",
    },
  },
]);
