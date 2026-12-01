import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

import {roles} from '../../static/room/employment';

export default function CV() {
  return <Layout title="CV · Andrew Horbach" description="Engineering work experience">
    <main className="folio resume">
      <header className="mast"><h1>Andrew <em>Horbach.</em></h1><p>DevOps &amp; platform engineering</p></header>
      <h2>Work experience</h2>
      {roles.map(job => <section key={job.role} className="job">
        <div className="job-date">{job.dates}<br/>{job.location}</div><div><h3>{job.company}</h3><b>{job.role}</b>
        <p>{job.details}</p></div>
      </section>)}
      <Link to="/docs/career">Read my four-year career retrospective →</Link>
    </main>
  </Layout>;
}
