import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const stub = fileURLToPath(new URL("./test/stubs/virtual-modules.ts", import.meta.url));

// Astro の getViteConfig は使わない。astro.config.ts の cosense() が動いて
// Cosense への取得が走り、テストの結果が記事の内容に左右されてしまうため。
export default defineConfig({
  resolve: {
    // theme-utils が読み込む、Astro のビルド中にしか無いモジュール
    alias: {
      "astro:content": stub,
      "virtual:cosense-site-kit/structure": stub,
    },
  },
  test: {
    include: ["test/**/*.test.ts"],
    // alias を効かせるため、外部モジュール扱いにせず Vite に変換させる
    server: { deps: { inline: ["@cosense-site-kit/theme-utils"] } },
  },
});
