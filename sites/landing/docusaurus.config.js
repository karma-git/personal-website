// @ts-check

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Andrew Horbach',
  tagline: 'DevOps · Platform · SRE Engineer',
  favicon: 'img/favicon.ico',

  url: 'https://www.andrewhorbach.com',
  baseUrl: '/',

  organizationName: 'karma-git',
  projectName: 'www.andrewhorbach.com',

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
        blog: false,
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
          {
            href: 'https://tech.andrewhorbach.com',
            label: 'tech →',
            position: 'right',
          },
          {
            href: 'https://self.andrewhorbach.com',
            label: 'self →',
            position: 'right',
          },
          {
            href: 'https://github.com/karma-git',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        copyright: `© ${new Date().getFullYear()} Andrew Horbach`,
      },
      colorMode: {
        defaultMode: 'dark',
        disableSwitch: false,
      },
    }),
};

module.exports = config;
