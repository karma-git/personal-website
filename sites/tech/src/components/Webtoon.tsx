import type { ReactNode } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

interface WebtoonProps {
  folder: string;
  images: string[];
}

export default function Webtoon({ folder, images }: WebtoonProps): ReactNode {
  const base = useBaseUrl(folder);
  return <div className="webtoon">{images.map(name => (
    <img key={name} src={base+'/'+name} alt={`Travel journal, panel ${name.split('.')[0]}`} loading="lazy" />
  ))}</div>;
}
