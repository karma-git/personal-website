import React from 'react';
import {useLocation} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';

export default function Home() {
  const reading = new URLSearchParams(useLocation().search).get('reading') === '1';
  const room = useBaseUrl('/room/index.html');
  if (!reading) return (
    <>
      <Head children={<title>After hours · Andrew Horbach</title>} />
      <iframe title="Andrew’s interactive room" src={room} style={{display:'block',width:'100%',height:'100dvh',border:0}} />
    </>
  );
  return (
    <Layout title="Andrew Horbach" description="Engineering notes and illustrated travel journals">
      <main className="folio">
        <header className="cover"><div><h1>Andrew<br/><em>Horbach.</em></h1>
          <p>Platform engineering, SRE and illustrated travel journals.</p>
          <Link className="ink-button" to="/">Enter the room →</Link></div>
          <Link className="print" to="/" aria-label="Enter the interactive room"><img src="/img/editorial/room.webp" alt="My after-hours room, with the workbench and snowboard"/></Link>
        </header>
        <section className="contents"><h2>On the shelves</h2><div>
          <Link to="/tech">Engineering notes <span>Knowledge base &amp; blog</span></Link>
          <Link to="/travel">Travel comics <span>Illustrated journals</span></Link>
          <Link to="/cv">Work experience <span>CV</span></Link>
        </div></section>
      </main>
    </Layout>
  );
}
