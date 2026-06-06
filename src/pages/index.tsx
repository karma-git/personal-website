import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

interface HeroProps {
  title: string;
  tagline: string;
}

function HomepageHero({ title, tagline }: HeroProps): JSX.Element {
  return (
    <header className={clsx('hero hero--primary')}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          {title}
        </Heading>
        <p className="hero__subtitle">{tagline}</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
          <Link
            className="button button--secondary button--lg"
            to="/docs/intro">
            Open Knowledge Base →
          </Link>
          <Link
            className="button button--outline button--lg"
            to="/blog">
            Blog
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description={siteConfig.tagline}>
      <HomepageHero title={siteConfig.title} tagline={siteConfig.tagline} />
      <main />
    </Layout>
  );
}
