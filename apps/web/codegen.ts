import type { CodegenConfig } from "@graphql-codegen/cli";

// Generates typed GraphQL documents for every graphql(`...`) call in src from the API's schema.
// Run with `npx nx codegen web`.
const config: CodegenConfig = {
  schema: "../api/src/graphql/schema.graphql",
  documents: ["src/**/*.{ts,tsx}", "!src/graphql/generated/**"],
  ignoreNoDocuments: true,
  generates: {
    "src/graphql/generated/": {
      preset: "client",
      presetConfig: { fragmentMasking: false },
      config: {
        // Documents are plain strings with types attached, so no GraphQL library ships to the browser.
        documentMode: "string",
        useTypeImports: true,
        enumsAsTypes: true,
        avoidOptionals: { field: true, inputValue: false },
      },
    },
  },
};

export default config;
