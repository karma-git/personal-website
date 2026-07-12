import type { ReactNode } from 'react';
import Layout from '@theme/Layout';

const useBaseUrl = require('@docusaurus/useBaseUrl').default;

// Add your WebP filenames here in order
const PANELS = [
  '01.webp',
  '02.webp',
  '03.webp',
];

const TITLE = 'Travel Story';
const BASE_PATH = '/travel/webtoon/';

export default function TravelWebtoon(): ReactNode {
  return (
    <Layout title={TITLE} description="My travel webtoon">
      <main
        style={{
          background: '#111',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: 0,
        }}
      >
        {PANELS.map((name) => (
          <img
            key={name}
            src={useBaseUrl(`${BASE_PATH}${name}`)}
            alt=""
            loading="lazy"
            style={{
              display: 'block',
              width: '100%',
              maxWidth: 640,
              height: 'auto',
            }}
          />
        ))}
      </main>
    </Layout>
  );
}
