import path from "node:path";
import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind";

Config.overrideWebpackConfig((currentConfiguration) =>
  enableTailwind(
    {
      ...currentConfiguration,
      resolve: {
        ...currentConfiguration.resolve,
        alias: {
          ...(currentConfiguration.resolve?.alias ?? {}),
          "@": path.resolve(process.cwd(), "src"),
        },
      },
    },
    {
      configLocation: path.resolve(process.cwd(), "tailwind.config.ts"),
    }
  )
);
