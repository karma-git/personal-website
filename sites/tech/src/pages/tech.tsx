import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

export default function Tech() {
  return <Layout title="Engineering notes" description="DevOps, platform engineering and SRE">
    <main className="folio">
      <header className="cover">
        <div><h1>Engineering<br/><em>notes.</em></h1>
          <p>Field notes on Kubernetes, infrastructure and running production systems.</p>
          <Link className="ink-button" to="/docs/intro">Open the knowledge base →</Link>
        </div>
        <Link className="print" to="/" aria-label="Explore the interactive workbench"><img src="/img/editorial/workbench.webp" alt="The two laptops and work notebooks on my desk"/></Link>
      </header>
      <section className="contents"><h2>From the workbench</h2>
        <div><Link to="/docs/kubernetes/helm-local-debug">Debugging Helm locally <span>Knowledge base</span></Link>
        <Link to="/blog/2025/05/19/rust-raycast">Boost macOS with Raycast <span>Technical blog</span></Link>
        <Link to="/docs/career">My first four years in engineering <span>Career notes</span></Link></div>
      </section>
      <nav className="folio-links"><Link to="/blog">All blog posts →</Link><Link to="/cv">Work experience →</Link></nav>
    </main></Layout>;
}
