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
      <main className="container margin-vert--xl">
        <h1>Andrew Horbach</h1>
        <p>Platform engineering, SRE and illustrated travel journals.</p>
        <p><Link to="/tech">Engineering notes</Link> · <Link to="/docs/career">My career in engineering</Link></p>
        <p><Link to="/travel">Travel comics</Link> · <Link to="/travel/april-11">April 11</Link></p>
        <Link to="/">Enter the room →</Link>
      </main>
    </Layout>
  );
}
