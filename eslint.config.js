import firebaseRulesPlugin from "@firebase/eslint-plugin-security-rules";

export default [
  {
    ignores: ["dist/**/*", "node_modules/**/*", "exports/**/*", "resources/**/*", "learningarcade/**/*", "tools/**/*", "multiplayer/**/*", "multiplayer-server/**/*"],
  },
  {
    ...firebaseRulesPlugin.configs["flat/recommended"],
    files: ["**/*.rules"],
  },
];
