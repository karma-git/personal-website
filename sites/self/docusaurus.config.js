// @ts-check
const { themes: prismThemes } = require('prism-react-renderer');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Andrew Horbach',
  tagline: 'Travel, life & stories',
  favicon: 'img/favicon.ico',

  url: 'https://self.andrewhorbach.com',
  baseUrl: '/',

  organizationName: 'karma-git',
  projectName: 'self.andrewhorbach.com',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: false,
        blog: {
          showReadingTime: true,
          blogSidebarCount: 10,
          onUntruncatedBlogPosts: 'ignore',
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
        title: 'Andrew Horbach',
        items: [
          { to: '/blog', label: 'Stories', position: 'left' },
          { href: 'https://tech.andrewhorbach.com', label: 'tech ⚙️', position: 'right' },
          { href: 'https://t.me/a_horbach', label: 'Telegram', position: 'right' },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Find me',
            items: [
              { label: 'Telegram', href: 'https://t.me/a_horbach' },
              { label: 'LinkedIn', href: 'https://www.linkedin.com/in/a-horbach/' },
              { label: 'Channel', href: 'https://t.me/devopsi' },
            ],
          },
        ],
        copyright: `© ${new Date().getFullYear()} Andrew Horbach`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

module.exports = config;
