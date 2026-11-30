import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

export default function Tech() {
  return (
    <Layout title="Engineering notes" description="DevOps, platform engineering and SRE">
      <main className="container margin-vert--xl">
        <h1>Engineering notes</h1>
        <p>Field notes on Kubernetes, infrastructure and running production systems.</p>
        <h2><Link to="/docs/intro">Knowledge base</Link></h2>
        <p>Guides and references from day-to-day engineering work.</p>
        <h2><Link to="/blog">Technical blog</Link></h2>
        <p>Experiments, tools and lessons from specific projects.</p>
        <h2><Link to="/docs/career">My career in engineering</Link></h2>
      </main>
    </Layout>
  );
}
