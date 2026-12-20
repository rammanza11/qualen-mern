import react from "eslint-plugin-react";
export default [
  {
    files: ["**/*.{js,jsx}"],
    plugins: { react },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      "no-unused-vars": ["error", { args: "none" }],
      "react/jsx-uses-react": "error",
      "react/jsx-uses-vars": "error",
      "no-unreachable": "error",
      "no-dupe-keys": "error",
      "react/jsx-key": "error",
    },
  },
];
