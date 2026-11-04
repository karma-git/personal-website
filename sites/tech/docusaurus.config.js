// @ts-check

const { themes: prismThemes } = require('prism-react-renderer');

const gitOrg = 'karma-git';
const gitRepoName = 'kb-v2';

/** @type {() => Promise<import('@docusaurus/types').Config>} */
async function createConfig() {
  const remarkMath = (await import('remark-math')).default;
  const rehypeKatex = (await import('rehype-katex')).default;
  const remarkEmoji = (await import('remark-emoji')).default;

  /** @type {import('@docusaurus/types').Config} */
  const config = {
    title: 'Andrew Horbach',
    tagline: 'An inspired DevOps | Platform | SRE Engineer',
    favicon: 'img/favicon.ico',

    url: 'https://tech.andrewhorbach.com',
    baseUrl: '/',

    organizationName: 'karma-git',
    projectName: 'tech.andrewhorbach.com',

    onBrokenLinks: 'throw',
    onBrokenAnchors: 'warn',

    markdown: {
      mermaid: true,
    },

    i18n: {
      defaultLocale: 'en',
      locales: ['en', 'ru'],
    },

    stylesheets: [
      {
        href: 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css',
        type: 'text/css',
        integrity: 'sha384-nB0miv6/jRmo5UMMR1wu3Gz6NLsoTkbqJghGIsx//Rlm+ZU03BU6SQNC66uf4l5',
        crossorigin: 'anonymous',
      },
    ],

    presets: [
      [
        'classic',
        /** @type {import('@docusaurus/preset-classic').Options} */
        ({
          docs: {
            sidebarPath: './sidebars.js',
            editUrl: `https://github.com/${gitOrg}/${gitRepoName}/blob/master/sites/tech/`,
            remarkPlugins: [remarkMath, remarkEmoji],
            rehypePlugins: [rehypeKatex],
          },
          blog: {
            showReadingTime: true,
            editUrl: `https://github.com/${gitOrg}/${gitRepoName}/blob/master/sites/tech/`,
            onUntruncatedBlogPosts: 'ignore',
            remarkPlugins: [remarkMath, remarkEmoji],
            rehypePlugins: [rehypeKatex],
          },
          theme: {
            customCss: './src/css/custom.css',
          },
        }),
      ],
    ],

    themeConfig:
      /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
      ({
        navbar: {
          title: 'home 🏠',
          logo: {
            alt: 'Logo',
            src: 'img/logo.svg',
          },
          items: [
            {
              type: 'docSidebar',
              sidebarId: 'tutorialSidebar',
              position: 'left',
              label: 'Docs',
            },
            { to: '/blog', label: 'Blog', position: 'left' },
            {
              href: `https://github.com/${gitOrg}/${gitRepoName}`,
              label: 'GitHub',
              position: 'right',
            },
          ],
        },
        footer: {
          style: 'dark',
          links: [
            {
              title: 'Community',
              items: [
                { label: 'Telegram', href: 'https://t.me/a_horbach' },
                { label: 'LinkedIn', href: 'https://www.linkedin.com/in/a-horbach/' },
                { label: 'Channel', href: 'https://t.me/devopsi' },
              ],
            },
          ],
          copyright: `Copyright © ${new Date().getFullYear()} Andrew Horbach. Built with Docusaurus.`,
        },
        prism: {
          theme: prismThemes.github,
          darkTheme: prismThemes.dracula,
          additionalLanguages: ['ruby', 'hcl', 'yaml', 'powershell', 'toml', 'bash'],
        },
      }),
  };

  config.themes = ['@docusaurus/theme-mermaid'];

  return config;
}

module.exports = createConfig;
