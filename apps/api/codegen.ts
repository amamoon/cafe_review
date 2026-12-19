import type { CodegenConfig } from "@graphql-codegen/cli";

// Generates resolver and schema types from schema.graphql. Run with `npx nx codegen api`.
const config: CodegenConfig = {
  schema: "src/graphql/schema.graphql",
  generates: {
    "src/graphql/generated/schema_types.ts": {
      plugins: ["typescript", "typescript-resolvers"],
      config: {
        useTypeImports: true,
        contextType: "../context.ts#Context",
        // Resolvers return our service types; fields they lack (Cafe.reviews) need their own resolver.
        mappers: {
          User: "../../types.ts#User",
          Cafe: "../../types.ts#Cafe",
          CafeRef: "../../types.ts#CafeRef",
          Review: "../../types.ts#ReviewForViewer",
          PlacePreview: "../../services/cafe_service.ts#PlacePreview",
        },
        mapperTypeSuffix: "Model",
        avoidOptionals: { field: true, inputValue: false },
        maybeValue: "T | null",
        inputMaybeValue: "T | null | undefined",
      },
    },
  },
};

export default config;
