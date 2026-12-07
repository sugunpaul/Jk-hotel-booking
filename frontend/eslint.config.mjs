import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // The site deliberately renders plain <img> elements (same markup and CSS as the original design).
      "@next/next/no-img-element": "off",
      "@typescript-eslint/no-unused-vars": "off",
      // The shadcn/ui components are kept as shipped with the original project; these React
      // Compiler rules flag patterns in them (matchMedia sync, random skeleton widths) as warnings.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "src/generated/**"]),
]);
