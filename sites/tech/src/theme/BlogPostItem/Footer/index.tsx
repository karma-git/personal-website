import React from 'react';
import {useBlogPost} from '@docusaurus/plugin-content-blog/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import OriginalFooter from '@theme-original/BlogPostItem/Footer';

import BlogDiscussion from '@site/src/components/BlogDiscussion';

export default function BlogPostFooter() {
  const {metadata, isBlogPostPage} = useBlogPost();
  const {i18n, siteConfig} = useDocusaurusContext();
  const locale = i18n.currentLocale;

  // Use the canonical blog path so translations share their discussion.
  const term = '/' + metadata.permalink.slice(siteConfig.baseUrl.length).replace(/\/$/, '');

  return (
    <>
      <OriginalFooter />
      {isBlogPostPage && <BlogDiscussion term={term} locale={locale} />}
    </>
  );
}
