---
title: "Automating macOS setup with Ansible Pull"
tags:
  - gitops
  - ansible
date: 2023-06-24
---

# Automating macOS setup with Ansible Pull


## The problem

I've been using macOS for three years and I'm on my fifth laptop replacement across two jobs. Moving to a new one is always a bit of a hassle, especially without a spare personal laptop :)

I'm not keen on restoring from Time Machine snapshots. I like treating my workstation more like a server: keep it as stateless as practical and configure it with **IaC**.

## The setup

I ended up with a simple setup:

1. A local cron job runs `ansible-pull -U https://github.com/kb play.yml`.
2. **Ansible** clones the repository and runs the playbook at the specified path. In my setup it applies to localhost.

```mermaid
graph TD

U[User Laptop] --> C[crontab]

C -- task `ansible-pull -U repo` --> A[Ansible]

A -- pull repo --> R[Config Repo]

R --> A

A -- apply ansible on machine--> U
```

## Takeaways
- Keeping my workstation setup in **IaC**, including software, GUI apps, and config files, feels like a good investment.
- It's convenient to apply **IaC** in a **GitOps** style, with configuration applied automatically to maintain the desired state. Here Ansible provides the automation without a full GitOps controller.

## Links
- [github ansible role macos-env](https://github.com/karma-git/kb/tree/master/ansible/roles/macos-env)
- [ansible-pull docs](https://docs.ansible.com/ansible/latest/cli/ansible-pull.html)
- [ansible gitops](https://www.ansible.com/blog/ops-by-pull-request-an-ansible-gitops-story)
- [ansible-pull & cron quickstart](https://www.devopsschool.com/blog/what-is-ansible-pull-and-how-can-we-use-it/)

