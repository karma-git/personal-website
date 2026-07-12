import type { ReactNode } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import styles from './index.module.css';

interface SiteCardProps {
  title: string;
  description: string;
  url: string;
  emoji: string;
}

function SiteCard({ title, description, url, emoji }: SiteCardProps): ReactNode {
  return (
    <Link to={url} className={styles.card}>
      <div className={styles.cardEmoji}>{emoji}</div>
      <h2 className={styles.cardTitle}>{title}</h2>
      <p className={styles.cardDescription}>{description}</p>
    </Link>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout title="Andrew Horbach" description="DevOps Engineer & Traveler">
      <main className={styles.main}>
        <h1 className={styles.heading}>Andrew Horbach</h1>
        <p className={styles.subheading}>Pick a corner of my world</p>
        <div className={styles.grid}>
          <SiteCard
            emoji="⚙️"
            title="tech"
            description="DevOps, Platform Engineering, SRE — notes, guides, deep dives"
            url="https://tech.andrewhorbach.com"
          />
          <SiteCard
            emoji="🌍"
            title="self"
            description="Travel, life, stories — the human side"
            url="https://self.andrewhorbach.com"
          />
        </div>
      </main>
    </Layout>
  );
}
