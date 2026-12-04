---
title: "What's under the hood of this website"
tags:
  - docusaurus
  - cloudflare
  - threejs
date: 2026-12-04
---

# What's under the hood of this website

A short tour of the stack behind andrewhorbach.com: what it is built with and where it runs.

![The After Hours 3D room](https://media.andrewhorbach.com/after-hours-media/v1/blog/room-tour.gif)

<!-- truncate -->

## Stack

- **Docusaurus 3 + React 18 + TypeScript** in a pnpm monorepo (`sites/tech`). Docs, blog and travel webtoons, in English and Russian.
- **Mermaid, KaTeX, giscus** as Docusaurus plugins. Comments and reactions live in GitHub Discussions.
- **Three.js r160** draws the 3D engineer's room on the home page. It is not an npm dependency: the module is vendored next to the scene and embedded through an iframe, so the engine and the Web Audio lifecycle stay isolated from the articles.
- **Playwright** for tests, **Taskfile** for local commands.

## Infrastructure

- **Cloudflare Pages** serves the static build. Its configuration is managed with **Terraform**.
- **Cloudflare CDN** serves room media from `media.andrewhorbach.com`; the origin is **S3**.
- **Pages Function** `/api/events` receives room interactions (CV opened, clip played) and writes them to **Cloudflare Analytics Engine**, with no cookies.
- **Cloudflare Worker** gives retired articles the right HTTP status.
- **GitHub Actions** runs typecheck, build and Playwright on every PR.

## Architecture

```mermaid
flowchart LR
    Dev["git push to master"] --> GH["GitHub"]
    GH --> CI["GitHub Actions: typecheck, build, Playwright"]
    GH --> CFP["Cloudflare Pages: pnpm build, static hosting"]
    TF["Terraform"] -.-> CFP

    subgraph Site["Docusaurus 3 + React + TypeScript"]
        Content["Docs, blog, travel (EN/RU)"]
        Room["Three.js room on /"]
        Giscus["giscus comments"]
    end

    Site --> CFP
    Worker["Worker: retired articles"] --> CFP
    Room -->|"events"| Fn["Pages Function /api/events"]
    Fn --> AE["Analytics Engine"]
    Room -->|"video clips"| CDN["Cloudflare CDN: media subdomain"]
    CDN --> S3[("S3")]
    Giscus --> GHD["GitHub Discussions"]
```
