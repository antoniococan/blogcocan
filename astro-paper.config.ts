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
    lightAndDarkMode: false,
    dynamicOgImage: true,
    showArchives: true,
    showBackButton: true,
    editPost: {
      enabled: true,
      url: "https://github.com/antoniococan/blogcocan/edit/main/",
    },
    search: "pagefind",
    toc: true,
  },
  socials: [
    { name: "github",   url: "https://github.com/antoniococan/" },
    { name: "mail",     url: "mailto:antoniococan@proton.me" },
  ],
  shareLinks: [
    { name: "whatsapp", url: "https://wa.me/?text=" },
    { name: "facebook", url: "https://www.facebook.com/sharer.php?u=" },
    { name: "x",        url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "pinterest", url: "https://pinterest.com/pin/create/button/?url=" },
    { name: "mail",     url: "mailto:?subject=See%20this%20post&body=" },
  ],
});
