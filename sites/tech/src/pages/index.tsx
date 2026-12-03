import React from 'react';
import {useLocation} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';

export default function Home() {
  const reading = new URLSearchParams(useLocation().search).get('reading') === '1';
  const room = useBaseUrl('/room/index.html');
  const {i18n} = useDocusaurusContext();
  const isRussian = i18n.currentLocale === 'ru';
  if (!reading) return (
    <>
      <Head children={<title>After hours · Andrew Horbach</title>} />
      <iframe
        title="Andrew’s interactive room"
        src={room}
        allowFullScreen
        style={{position:'fixed',inset:0,display:'block',width:'100%',height:'100%',border:0}}
      />
    </>
  );
  return (
    <Layout title="Andrew Horbach" description="Tech Blog and CV">
      <main className="folio">
        <header className="cover"><div><h1>Andrew<br/><em>Horbach.</em></h1>
          <p>{isRussian ? 'Статьи и заметки о платформенной инженерии и SRE.' : 'Articles and field notes on platform engineering and SRE.'}</p>
          <Link className="ink-button" to="/">{isRussian ? 'Войти в комнату →' : 'Enter the room →'}</Link></div>
          <Link className="print" to="/" aria-label="Enter the interactive room"><img src="/img/editorial/room.webp" alt="My after-hours room, with the workbench and snowboard"/></Link>
        </header>
        <section className="contents"><h2>{isRussian ? 'На полках' : 'On the shelves'}</h2><div>
          <Link to="/blog">Tech Blog <span>{isRussian ? 'Технические статьи' : 'Technical articles'}</span></Link>
          <Link to="/cv">{isRussian ? 'Опыт работы' : 'Work experience'} <span>CV</span></Link>
        </div></section>
      </main>
    </Layout>
  );
}
