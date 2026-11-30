import type { ReactNode } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

interface WebtoonProps {
  folder: string;
  images: string[];
}

export default function Webtoon({ folder, images }: WebtoonProps): ReactNode {
  return (
    <div style={{
      background: '#0d0d0d',
      margin: '0 calc(-1 * var(--ifm-spacing-horizontal, 1rem))',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}>
      {images.map((name) => (
        <img
          key={name}
          src={useBaseUrl(`${folder}/${name}`)}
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
    </div>
  );
}
