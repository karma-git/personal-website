import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';

export default function Home(): ReactNode {
  return (
    <Layout title="Andrew Horbach" description="Travel, life & stories">
      <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - var(--ifm-navbar-height))', textAlign: 'center', padding: '2rem' }}>
        <h1>Andrew Horbach</h1>
        <p style={{ color: 'var(--ifm-color-emphasis-600)', marginBottom: '2rem' }}>
          Travel, life & stories
        </p>
        <Link className="button button--primary button--lg" to="/blog">
          Read stories →
        </Link>
      </main>
    </Layout>
  );
}
