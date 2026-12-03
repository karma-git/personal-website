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

    url: 'https://www.andrewhorbach.com',
    baseUrl: '/',

    organizationName: 'karma-git',
    projectName: 'kb-v2',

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

    plugins: [
      require.resolve('./retired-articles-plugin'),
      ['@docusaurus/plugin-client-redirects', {
        redirects: [
          { from: '/tech', to: '/blog' },
          { from: '/blog/2022/11/23/pl-engineering', to: '/blog/2022/10/22/pl-engineering' },
          { from: '/kb/blog/2022-11-23-pl-engineering', to: '/blog/2022/10/22/pl-engineering' },
          { from: '/docs/platform/platform-engineering', to: '/blog/2022/10/22/pl-engineering' },
          { from: '/Andrew-Horbach.github.io-Public/docs/DevOps/platform-engineering', to: '/blog/2022/10/22/pl-engineering' },
          { from: '/Andrew-Horbach.github.io-Public/blog/aws-ebs-snapshot', to: '/blog/aws-ebs-snapshot' },
          { from: '/Andrew-Horbach.github.io-Public/blog/helm-vs-python', to: '/blog/helm-vs-python' },
          { from: '/Andrew-Horbach.github.io-Public/blog/kubed-cross-sync', to: '/blog/kubed-cross-sync' },
          { from: '/Andrew-Horbach.github.io-Public/blog/terraformer', to: '/blog/terraformer' },
          { from: '/Andrew-Horbach.github.io-Public/blog/vagrant-karma-linux', to: '/blog/vagrant-karma-linux' },
          { from: '/kb/blog/2023-01-13-irsa', to: '/blog/2023/01/13/irsa' },
          { from: '/kb/blog/2023-02-26-ansible-provisioner', to: '/blog/2023/02/26/ansible-provisioner' },
          { from: '/kb/blog/2023-03-28-xonsh', to: '/blog/2023/03/28/xonsh' },
          { from: '/kb/blog/2023-06-24-ansible-pull-localhost', to: '/blog/2023/06/24/ansible-pull-localhost' },
          { from: '/kb/blog/2023-07-08-async-k8s-client', to: '/blog/2023/07/08/async-k8s-client' },
        ],
      }],
    ],

    presets: [
      [
        'classic',
        /** @type {import('@docusaurus/preset-classic').Options} */
        ({
          docs: false,
          blog: {
            blogTitle: 'Tech Blog',
            showReadingTime: true,
            editUrl: `https://github.com/${gitOrg}/${gitRepoName}/edit/master/sites/tech/`,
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
          title: 'Andrew Horbach',
          logo: {
            alt: '',
            src: 'img/logo.svg',
          },
          items: [
            { to: '/blog', label: 'Tech Blog', position: 'left' },
            { to: '/cv', label: 'CV', position: 'left' },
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
