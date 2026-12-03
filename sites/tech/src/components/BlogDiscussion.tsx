import React from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import {useColorMode} from '@docusaurus/theme-common';
import Giscus from '@giscus/react';

interface BlogDiscussionProps {
  term: string;
  locale: string;
}

export default function BlogDiscussion({term, locale}: BlogDiscussionProps) {
  const {colorMode} = useColorMode();
  const isRussian = locale === 'ru';

  return (
    <section className="margin-top--lg" aria-labelledby="blog-discussion-title">
      <h2 id="blog-discussion-title">
        {isRussian ? 'Комментарии и реакции' : 'Comments and reactions'}
      </h2>
      <BrowserOnly>
        {() => (
          <Giscus
            key={term}
            repo="karma-git/personal-website"
            repoId="R_kgDOSyi7bw"
            category="Announcements"
            categoryId="DIC_kwDOSyi7b84DMmvC"
            mapping="specific"
            term={term}
            strict="1"
            reactionsEnabled="1"
            inputPosition="bottom"
            theme={window.parent === window ? colorMode : 'dark'}
            lang={isRussian ? 'ru' : 'en'}
            loading="lazy"
          />
        )}
      </BrowserOnly>
    </section>
  );
}
