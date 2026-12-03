export const profile = {
  title: 'Engineer',
  location: 'Limassol, Cyprus',
  summary: '6+ years of experience in cloud infrastructure and orchestration. Worked in platform teams and embedded product and analytics squads, building developer-friendly platforms and improving CI/CD workflows.',
  skills: ['Kubernetes', 'Amazon Web Services (AWS)', 'Terraform'],
  languages: ['Russian (Native or Bilingual)', 'Belarusian (Professional Working)', 'English (Professional Working)', 'Greek (Elementary)'],
  education: {
    institution: 'Belarusian National Technical University',
    program: 'Information Systems and Technologies',
    dates: 'Sep 2014 – Jun 2020',
  },
};

export const roles = [
  {
    company: 'Exness',
    role: 'DevOps Engineer',
    dates: 'Jan 2024 – present',
    location: 'Cyprus',
    details: 'Managed 26+ on-premises clusters and around 10 AWS clusters. Implemented the EKS upgrade process and migrated applications and traffic to a secure cluster.',
    stack: 'Kubernetes, Helm, Helmfile, GitLab CI/CD, Terraform, Terragrunt, AWS, Argo CD, Istio, ingress-nginx, Vault, Teleport.',
    responsibilities: [
      'Supported releases for multiple development teams.',
      'Configured GitLab CI/CD pipelines and Kubernetes manifests for development and production.',
      'Managed more than 26 on-premises clusters and around 10 AWS clusters.',
    ],
    achievements: [
      'Implemented the process for upgrading AWS EKS clusters.',
      'Migrated applications and switched traffic to a secure cluster.',
    ],
  },
  {
    company: 'Nexters',
    role: 'DevOps/Platform Engineer',
    dates: 'Jul 2021 – Jan 2024',
    location: 'Cyprus',
    details: 'Built and operated an internal developer platform on EKS. Improved cluster upgrades and environment creation. Maintained shared CI/CD and observability.',
    stack: 'AWS (IAM, VPC, EC2, EKS, Route 53, ECR, S3), GitLab CI/CD, Terraform, Terragrunt, Kubernetes, Helm, Python, Argo CD, Karpenter, Traefik, VictoriaMetrics, Loki, Vector, GitLab Runners.',
    responsibilities: [
      'Built and managed EKS clusters for the internal developer platform using Terraform, Terragrunt, Argo CD and Helm.',
      'Developed shared CI/CD pipelines and maintained VictoriaMetrics for metrics and Loki and Vector for logs.',
      'Participated in hiring, mentoring, task allocation and architectural planning.',
    ],
    achievements: [
      'Migrated storage provisioning from gp2 to EBS CSI while preserving all data.',
      'Migrated the Kubernetes metrics stack from Prometheus to VictoriaMetrics.',
      'Improved EKS cluster upgrades and the process for creating environments.',
      'Documented the platform with Material for MkDocs.',
      'Built a FastAPI API and Typer CLI for engineers using the platform.',
      'Added pytest coverage for Alertmanager routes and receivers.',
      'Retained dockerd as the container runtime for build nodes.',
    ],
  },
  {
    company: 'Gcore',
    role: 'Hardware Engineer',
    dates: 'Jan 2021 – Jul 2021',
    location: 'Moscow, Russia',
    details: 'Diagnosed server and network hardware, worked on-site in data centers and automated routine tasks with Python.',
    stack: 'Linux, Python, Docker, Ansible.',
    responsibilities: [
      'Remotely diagnosed servers, network devices and power distribution units.',
      'Worked as a field engineer in data centers.',
      'Coordinated with clients, procurement, vendors and on-site technicians.',
    ],
    achievements: [
      'Automated routine tasks with Python and integrations with Jira, Paramiko, CDB/NetBox (IPAM), SAP, Slack and Telegram.',
    ],
  },
  {
    company: 'Gcore',
    role: 'Hardware Support Engineer',
    dates: 'Jan 2020 – Jan 2021',
    location: 'Belarus',
    details: 'Provided infrastructure support on the hardware team.',
  },
  {
    company: 'OZ.by',
    role: 'System Administrator',
    dates: 'Feb 2019 – Jan 2020',
    location: 'Minsk, Belarus',
    details: 'Provided help desk support at OOO «Приносим радость», whose brands include OZ and OZ.by.',
  },
];

export function jobSections(job) {
  return [
    {title: 'Tech stack', items: job.stack ? [job.stack] : []},
    {title: 'Responsibilities', items: job.responsibilities ?? []},
    {title: 'Achievements', items: job.achievements ?? []},
  ].filter(section => section.items.length);
}
