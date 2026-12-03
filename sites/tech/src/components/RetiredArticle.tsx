import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';

export default function RetiredArticle() {
  const {i18n} = useDocusaurusContext();
  const russian = i18n.currentLocale === 'ru';
  const title = russian ? 'Статья снята с публикации' : 'This article has been retired';

  return (
    <Layout title={title}>
      <Head children={<meta name="robots" content="noindex" />} />
      <main className="folio" data-retired-article>
        <header className="mast">
          <h1>{title}</h1>
          <p>{russian
            ? 'Я намеренно снял эту статью с публикации. Она не дотягивает до уровня материалов, которые я хочу оставлять в Tech Blog.'
            : 'I took this article down because it falls short of the standard I want to keep for Tech Blog.'}</p>
          <Link className="ink-button" to="/blog">{russian ? 'Вернуться в Tech Blog' : 'Back to Tech Blog'}</Link>
        </header>
      </main>
    </Layout>
  );
}
