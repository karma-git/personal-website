import React from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

import {jobSections, profile as englishProfile, roles as englishRoles, russianProfile, russianRoles} from '../room/employment';

export default function CV() {
  const {i18n} = useDocusaurusContext();
  const isRussian = i18n.currentLocale === 'ru';
  const profile = isRussian ? russianProfile : englishProfile;
  const roles = isRussian ? russianRoles : englishRoles;

  return <Layout title="CV · Andrew Horbach" description={isRussian ? 'Опыт работы инженера' : 'Engineering work experience'}>
    <main className="folio resume">
      <header className="mast"><h1>Andrew <em>Horbach.</em></h1><p>{profile.title} · {profile.location}</p></header>
      <p>{profile.summary}</p>
      <h2>{isRussian ? 'Опыт работы' : 'Work experience'}</h2>
      {roles.map(job => <section key={job.id} className="job">
        <div className="job-date">{[job.dates, job.duration].filter(Boolean).join(' · ')}<br/>{job.location}</div>
        <div>
          <h3>{job.company}</h3>
          <b>{[job.role, job.employmentType].filter(Boolean).join(' · ')}</b>
          <p>{job.details}</p>
          {jobSections(job, isRussian).map(section => <div key={section.title}>
            <h4>{section.title}</h4>
            <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>
          </div>)}
        </div>
      </section>)}
      <h2>{isRussian ? 'Образование' : 'Education'}</h2>
      <section className="job">
        <div className="job-date">{profile.education.dates}</div>
        <div><h3>{profile.education.institution}</h3><p>{profile.education.program}</p></div>
      </section>
      <h2>{isRussian ? 'Навыки' : 'Skills'}</h2>
      <p>{profile.skills.join(' · ')}</p>
      <h2>{isRussian ? 'Языки' : 'Languages'}</h2>
      <ul>{profile.languages.map(language => <li key={language}>{language}</li>)}</ul>
    </main>
  </Layout>;
}
