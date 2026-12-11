import { DefaultTheme, defineConfig, type UserConfig } from "vitepress";
import { withSidebar } from "vitepress-sidebar";

const vitePressOptions: UserConfig<DefaultTheme.Config> = {
  title: "Flygar's Blog",
  description: "A VitePress Site",
  head: [["link", { rel: "icon", href: "/favicon.ico" }, ""]],
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    search: {
      provider: "local",
    },
    outline: "deep",
    nav: nav(),
  },
  // LaTeX support
  markdown: {
    math: true,
    // 别名, 作用: 配合`my-fonts.css`中的自定义css在代码块区域右上角渲染图标
    languageAlias: {
      terminal: "bash",
      copilot: "txt",
    },
  },
};

// https://vitepress.dev/reference/site-config
export default defineConfig(
  withSidebar(vitePressOptions, [
    {
      documentRootPath: "/docs",
      splitSidebarByFolder: true,
      useTitleFromFileHeading: true,
      capitalizeEachWords: true,
      sortFolderTo: "top",
      useFolderLinkFromIndexFile: true, // 文件夹链接 = 它的 index.md
      useFolderTitleFromIndexFile: true, // 文件夹标题 = index.md 的 H1
      excludeByGlobPattern: ["index.md"],
    },
  ]),
);

function nav(): DefaultTheme.NavItem[] {
  return [
    // Home
    {
      text: "Home",
      link: "/",
    },
    // Pages
    {
      text: "Pages",
      activeMatch: "/pages/",
      items: [
        {
          items: [
            { text: "Linux", link: "/pages/linux/" },
            { text: "Docker", link: "/pages/docker/" },
          ],
        },
        {
          items: [
            { text: "Rust", link: "/pages/rust/" },
            { text: "Python", link: "/pages/python/" },
            { text: "Golang", link: "/pages/golang/" },
          ],
        },
        {
          items: [{ text: "Misc", link: "/pages/misc/" }],
        },
      ],
    },
  ];
}
