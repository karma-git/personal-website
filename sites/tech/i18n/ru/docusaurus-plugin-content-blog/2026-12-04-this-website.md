---
title: "Что под капотом у этого сайта"
tags:
  - docusaurus
  - cloudflare
  - threejs
date: 2026-12-04
---

# Что под капотом у этого сайта

Короткий обзор стека andrewhorbach.com: на чём он построен и где работает.

![3D-комната After Hours](https://media.andrewhorbach.com/after-hours-media/v1/blog/room-tour.gif)

<!-- truncate -->

## Стек

- **Docusaurus 3 + React 18 + TypeScript** в монорепе на pnpm (`sites/tech`). Docs, блог и путевые вебтуны на английском и русском.
- **Mermaid, KaTeX, giscus** как плагины Docusaurus. Комментарии и реакции хранятся в GitHub Discussions.
- **Three.js r160** рисует 3D-комнату инженера на главной. Это не npm-зависимость: модуль лежит рядом со сценой и встроен через iframe, поэтому движок и жизненный цикл Web Audio отделены от страниц статей.
- **Playwright** для тестов, **Taskfile** для локальных команд.

## Инфраструктура

- **Cloudflare Pages** отдаёт статическую сборку. Конфигурацией управляет **Terraform**.
- **Cloudflare CDN** раздаёт медиа комнаты с `media.andrewhorbach.com`, источник — **S3**.
- **Pages Function** `/api/events` принимает действия в комнате (открытие CV, запуск клипа) и пишет их в **Cloudflare Analytics Engine**, без cookies.
- **Cloudflare Worker** отдаёт удалённым статьям правильный HTTP-статус.
- **GitHub Actions** гоняет typecheck, сборку и Playwright на каждом PR.

## Архитектура

```mermaid
flowchart LR
    Dev["git push в master"] --> GH["GitHub"]
    GH --> CI["GitHub Actions: typecheck, build, Playwright"]
    GH --> CFP["Cloudflare Pages: pnpm build, статика"]
    TF["Terraform"] -.-> CFP

    subgraph Site["Docusaurus 3 + React + TypeScript"]
        Content["Docs, блог, travel (EN/RU)"]
        Room["Three.js комната на /"]
        Giscus["Комментарии giscus"]
    end

    Site --> CFP
    Worker["Worker: удалённые статьи"] --> CFP
    Room -->|"события"| Fn["Pages Function /api/events"]
    Fn --> AE["Analytics Engine"]
    Room -->|"видеоклипы"| CDN["Cloudflare CDN: поддомен media"]
    CDN --> S3[("S3")]
    Giscus --> GHD["GitHub Discussions"]
```
