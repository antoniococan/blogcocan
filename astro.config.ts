import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import remarkDirective from "remark-directive";
import remarkTheorem from "./src/utils/remarkTheorem.mjs";
import remarkAnimation from "./src/utils/remarkAnimation.mjs";
import { checkReferences } from "./src/utils/references.mjs";
import mermaid from "astro-mermaid";

import {
  defineConfig,
  envField,
  fontProviders,
  svgoOptimizer,
} from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { rehypeHeadingIds, unified } from "@astrojs/markdown-remark";
import rehypeCallouts from "rehype-callouts";
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import { transformerFileName } from "./src/utils/transformers/fileName";
import { rehypeTableWrapper } from "./src/utils/rehypeTableWrapper";
import {
  inlineTocDeprecation,
  rehypeInlineToc,
} from "./src/utils/rehypeInlineToc";
import config from "./astro-paper.config";

// The folder of the C++ series was once called "cpp-pogramming". The old
// addresses lead to the new ones.
const oldCpp = "/posts/programming/cpp-pogramming";
const newCpp = "/blogcocan/posts/programming/cpp-programming";
const redirects = {
  [`${oldCpp}/cpp-0`]: `${newCpp}/cpp-0/`,
  [`${oldCpp}/cpp-1`]: `${newCpp}/cpp-1/`,
  [`${oldCpp}/cpp-2`]: `${newCpp}/cpp-2/`,
  [`${oldCpp}/cpp-3`]: `${newCpp}/cpp-3/`,
  [`${oldCpp}/cpp-4`]: `${newCpp}/cpp-4/`,
  [`${oldCpp}/cpp-vectors`]: `${newCpp}/cpp-8/`,
  [`${oldCpp}/cpp-iterators`]: `${newCpp}/cpp-24/`,
  "/topics/programming/cpp-pogramming":
    "/blogcocan/topics/programming/cpp-programming/",
};

export default defineConfig({
  site: config.site.url,
  base: "/blogcocan",
  redirects,
  integrations: [
    mermaid({
      theme: "default",
      autoTheme: true,
      enableLog: false,
    }),
    mdx(),
    sitemap({
      filter: page =>
        config.features?.showArchives !== false || !/\/archives\/?$/.test(page),
    }),
    inlineTocDeprecation(),
    checkReferences(),
  ],
  i18n: {
    locales: ["en"],
    defaultLocale: "en",
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    // Deprecated: the theme no longer uses remark-toc or remark-collapse.
    processor: unified({
      remarkPlugins: [
        remarkMath,
        remarkDirective,
        remarkTheorem,
        remarkAnimation,
      ],
      rehypePlugins: [
        rehypeHeadingIds,
        rehypeInlineToc,
        rehypeCallouts,
        rehypeTableWrapper,
        rehypeKatex,
      ],
    }),
    shikiConfig: {
      themes: { light: "min-light", dark: "night-owl" },
      defaultColor: false,
      wrap: false,
      transformers: [
        transformerFileName({ style: "v2", hideDot: false }),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
      ],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  fonts: [
    {
      name: "Google Sans Code",
      cssVariable: "--font-google-sans-code",
      provider: fontProviders.google(),
      fallbacks: ["monospace"],
      weights: [300, 400, 500, 600, 700],
      styles: ["normal", "italic"],
      formats: ["woff", "ttf"],
    },
  ],
  env: {
    schema: {
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
    },
  },
  experimental: {
    svgOptimizer: svgoOptimizer(),
  },
});
