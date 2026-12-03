export interface Job {
  id: string;
  company: string;
  role: string;
  dates: string;
  duration?: string;
  employmentType?: string;
  location: string;
  details: string;
  stack?: string;
  responsibilities?: string[];
  achievements?: string[];
}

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

export const roles: Job[] = [
  {
    id: 'exness-devops',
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
    id: 'nexters-platform',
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
    id: 'intellectokids-devops',
    company: 'IntellectoKids',
    role: 'DevOps Engineer',
    dates: 'Aug 2022 – Dec 2023',
    duration: '1 yr 5 mos',
    employmentType: 'Part-time',
    location: 'Remote',
    details: 'Supported AWS infrastructure for product applications and data analytics.',
    stack: 'AWS (ECS, Lambda, RDS, DocumentDB, Redshift, OpenSearch), Terraform, Ansible, GitHub Actions, Python, Apache Airflow.',
    responsibilities: [
      'Managed and maintained AWS infrastructure for backend and frontend applications.',
      'Maintained infrastructure for the Data Analytics team, including data processing workflows and analytics services.',
    ],
  },
  {
    id: 'gcore-hardware',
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
    id: 'gcore-hardware-support',
    company: 'Gcore',
    role: 'Hardware Support Engineer',
    dates: 'Jan 2020 – Jan 2021',
    location: 'Belarus',
    details: 'Provided infrastructure support on the hardware team.',
  },
  {
    id: 'oz-sysadmin',
    company: 'OZ.by',
    role: 'System Administrator',
    dates: 'Feb 2019 – Jan 2020',
    location: 'Minsk, Belarus',
    details: 'Provided help desk support at Prinosim Radost LLC, whose brands include OZ and OZ.by.',
  },
];

export function jobSections(job: Job, isRussian = false) {
  return [
    {title: isRussian ? 'Стек технологий' : 'Tech stack', items: job.stack ? [job.stack] : []},
    {title: isRussian ? 'Обязанности' : 'Responsibilities', items: job.responsibilities ?? []},
    {title: isRussian ? 'Достижения' : 'Achievements', items: job.achievements ?? []},
  ].filter(section => section.items.length);
}

export const russianProfile = {
  ...profile,
  title: 'Инженер',
  location: 'Лимасол, Кипр',
  summary: 'Более шести лет работы с облачной инфраструктурой и оркестрацией. В платформенных, продуктовых и аналитических командах я развивал внутренние платформы для разработчиков и улучшал процессы CI/CD.',
  languages: ['Русский (родной или на уровне носителя)', 'Белорусский (профессиональный)', 'Английский (профессиональный)', 'Греческий (начальный)'],
  education: {
    institution: 'Белорусский национальный технический университет',
    program: 'Информационные системы и технологии',
    dates: 'Сентябрь 2014 — июнь 2020',
  },
};

const translations: Record<string, Omit<Job, 'id' | 'company'>> = {
  'exness-devops': {
    role: 'DevOps-инженер',
    dates: 'Январь 2024 — настоящее время',
    location: 'Кипр',
    details: 'Управлял более чем 26 локальными кластерами и примерно 10 кластерами в AWS. Выстроил процесс обновления EKS и перенёс приложения и трафик в защищённый кластер.',
    responsibilities: [
      'Сопровождал релизы нескольких команд разработки.',
      'Настраивал пайплайны GitLab CI/CD и манифесты Kubernetes для сред разработки и продакшена.',
      'Управлял более чем 26 локальными кластерами и примерно 10 кластерами в AWS.',
    ],
    achievements: [
      'Выстроил процесс обновления кластеров AWS EKS.',
      'Перенёс приложения и переключил трафик на защищённый кластер.',
    ],
  },
  'nexters-platform': {
    role: 'DevOps / платформенный инженер',
    dates: 'Июль 2021 — январь 2024',
    location: 'Кипр',
    details: 'Развивал и сопровождал внутреннюю платформу для разработчиков на EKS. Улучшал обновление кластеров и создание окружений, поддерживал общие пайплайны CI/CD и средства наблюдаемости.',
    responsibilities: [
      'Создавал и сопровождал кластеры EKS для внутренней платформы с Terraform, Terragrunt, Argo CD и Helm.',
      'Развивал общие пайплайны CI/CD, поддерживал VictoriaMetrics для метрик, а также Loki и Vector для логов.',
      'Участвовал в найме, наставничестве, распределении задач и проектировании архитектуры.',
    ],
    achievements: [
      'Перевёл управление хранилищем с gp2 на EBS CSI с сохранением всех данных.',
      'Перенёс сбор метрик Kubernetes с Prometheus на VictoriaMetrics.',
      'Улучшил обновление кластеров EKS и процесс создания окружений.',
      'Подготовил документацию платформы на Material for MkDocs.',
      'Разработал API на FastAPI и CLI на Typer для пользователей платформы.',
      'Добавил тесты pytest для маршрутов и получателей Alertmanager.',
      'Сохранил dockerd как среду выполнения контейнеров на узлах для сборки.',
    ],
  },
  'intellectokids-devops': {
    role: 'DevOps-инженер',
    dates: 'Август 2022 — декабрь 2023',
    duration: '1 год 5 месяцев',
    employmentType: 'Частичная занятость',
    location: 'Удалённо',
    details: 'Сопровождал инфраструктуру AWS для продуктовых приложений и аналитики данных.',
    responsibilities: [
      'Управлял инфраструктурой AWS для бэкенда и фронтенда и поддерживал её работу.',
      'Сопровождал инфраструктуру команды аналитики данных, включая процессы обработки данных и аналитические сервисы.',
    ],
  },
  'gcore-hardware': {
    role: 'Инженер по оборудованию',
    dates: 'Январь 2021 — июль 2021',
    location: 'Москва, Россия',
    details: 'Диагностировал серверное и сетевое оборудование, работал в дата-центрах и автоматизировал рутинные задачи на Python.',
    responsibilities: [
      'Удалённо диагностировал серверы, сетевые устройства и блоки распределения питания.',
      'Работал выездным инженером в дата-центрах.',
      'Координировал работу с клиентами, закупками, поставщиками и местными техниками.',
    ],
    achievements: [
      'Автоматизировал рутинные задачи на Python с интеграциями Jira, Paramiko, CDB/NetBox (IPAM), SAP, Slack и Telegram.',
    ],
  },
  'gcore-hardware-support': {
    role: 'Инженер поддержки оборудования',
    dates: 'Январь 2020 — январь 2021',
    location: 'Беларусь',
    details: 'Поддерживал инфраструктуру в команде серверного оборудования.',
  },
  'oz-sysadmin': {
    role: 'Системный администратор',
    dates: 'Февраль 2019 — январь 2020',
    location: 'Минск, Беларусь',
    details: 'Работал в службе технической поддержки ООО «Приносим радость», которому принадлежат бренды OZ и OZ.by.',
  },
};

export const russianRoles = roles.map(job => ({...job, ...translations[job.id]}));
