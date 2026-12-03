import React from 'react';
import Layout from '@theme/Layout';

import {jobSections, profile, roles} from '../../static/room/employment';

export default function CV() {
  return <Layout title="CV · Andrew Horbach" description="Engineering work experience">
    <main className="folio resume">
      <header className="mast"><h1>Andrew <em>Horbach.</em></h1><p>{profile.title} · {profile.location}</p></header>
      <p>{profile.summary}</p>
      <h2>Work experience</h2>
      {roles.map(job => <section key={job.role} className="job">
        <div className="job-date">{job.dates}<br/>{job.location}</div>
        <div>
          <h3>{job.company}</h3>
          <b>{job.role}</b>
          <p>{job.details}</p>
          {jobSections(job).map(section => <div key={section.title}>
            <h4>{section.title}</h4>
            <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>
          </div>)}
        </div>
      </section>)}
      <h2>Education</h2>
      <section className="job">
        <div className="job-date">{profile.education.dates}</div>
        <div><h3>{profile.education.institution}</h3><p>{profile.education.program}</p></div>
      </section>
      <h2>Skills</h2>
      <p>{profile.skills.join(' · ')}</p>
      <h2>Languages</h2>
      <ul>{profile.languages.map(language => <li key={language}>{language}</li>)}</ul>
    </main>
  </Layout>;
}
