import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://antoniococan.github.io",
    title: "Antonio Cocan",
    description:
      "Antonio Cocan's blog: notes on algebra, algebraic geometry and C++, and posts on research and academic life.",
    author: "Antonio Cocan",
    profile: "https://antoniococan.github.io/",
    ogImage: "og.png",
    lang: "en",
    timezone: "Europe/Helsinki",
    dir: "ltr",
  },
  posts: {
    perPage: 10,
    perIndex: 3,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: true,
    showBackButton: true,
    editPost: { enabled: false },
    search: "pagefind",
    toc: true,
  },
  socials: [
    { name: "github",   url: "https://github.com/antoniococan/" },
    { name: "mail",     url: "mailto:antoniococan@proton.me" },
  ],
  shareLinks: [
    { name: "mail",     url: "mailto:?subject=See%20this%20post&body=" },
  ],
});
