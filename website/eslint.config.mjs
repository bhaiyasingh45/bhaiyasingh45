import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
  {
    // Supplied 3D scene modules, kept close to their original dense form (ADR 0028).
    files: ["app/next-shift/engine/{kit,people,robots,scenes-*}.js"],
    rules: { "@typescript-eslint/no-unused-vars": "off", "@typescript-eslint/no-unused-expressions": "off", "@typescript-eslint/no-this-alias": "off", "prefer-const": "off" },
  },
]);

export default eslintConfig;
