import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import '../css/custom.css';

interface SiteCard {
  label: string;
  title: string;
  desc: string;
  href: string;
}

const SITES: SiteCard[] = [
  {
    label: 'tech',
    title: 'tech.andrewhorbach.com',
    desc: 'DevOps, Kubernetes, Platform Engineering, SRE notes & blog',
    href: 'https://tech.andrewhorbach.com',
  },
  {
    label: 'self',
    title: 'self.andrewhorbach.com',
    desc: 'Travel webtoon, personal stories',
    href: 'https://self.andrewhorbach.com',
  },
];

const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/karma-git' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/andrewhorbach' },
  { label: 'Telegram', href: 'https://t.me/andrewhorbach' },
];

export default function Home(): JSX.Element {
  return (
    <Layout title="Andrew Horbach" description="DevOps · Platform · SRE Engineer">
      <main className="hero">
        <h1 className="hero__title">Andrew Horbach</h1>
        <p className="hero__subtitle">DevOps · Platform · SRE Engineer</p>

        <div className="hero-links">
          {SITES.map((site) => (
            <Link key={site.href} className="hero-card" to={site.href}>
              <span className="hero-card__label">{site.label}</span>
              <span className="hero-card__title">{site.title}</span>
              <span className="hero-card__desc">{site.desc}</span>
            </Link>
          ))}
        </div>

        <div className="social-links">
          {SOCIALS.map((s) => (
            <Link key={s.href} className="social-link" to={s.href}>
              {s.label}
            </Link>
          ))}
        </div>
      </main>
    </Layout>
  );
}
