import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

import {roles} from '../../static/room/employment';

export default function CV() {
  return <Layout title="CV · Andrew Horbach" description="Engineering work experience">
    <main className="container margin-vert--xl" style={{maxWidth: 760}}>
      <h1>Andrew Horbach</h1><p>DevOps &amp; platform engineering</p>
      <h2>Work experience</h2>
      {roles.map(job => <section key={job.role} className="margin-vert--lg">
        <h3>{job.company} · {job.role}</h3>
        <p><small>{job.dates} · {job.location}</small><br/>{job.details}</p>
      </section>)}
      <Link to="/docs/career">Read my four-year career retrospective →</Link>
    </main>
  </Layout>;
}
