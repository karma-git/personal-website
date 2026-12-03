---
title: Lens - build from source
date: 2022-11-20
description: How I built Lens 5.5.4 from source on macOS.
slug: lens-build
authors: [a.horbach]
tags: [k8s, nodejs]
image: https://i.imgur.com/mErPwqL.png
hide_table_of_contents: false
---

# title

## Background

Lens 6 wouldn't start. I couldn't fix it quickly, so I decided to roll back to an earlier version.

```shell
DEBUG=true /Applications/Lens.app/Contents/MacOS/Lens
```
The debug logs showed errors, but I couldn't find anything helpful in the [Lens GitHub issues](https://github.com/lensapp/lens).

Earlier releases weren't easy to download. One option was to build from source.

## Building Lens

```shell
$ git clone https://github.com/lensapp/lens.git
$ git checkout v5.5.4 # Last stable 5.x release
$ make build
```
This is where I ran into trouble, mostly around incompatible Node.js and package versions.

I used `nvm` to change Node.js versions and followed [this macOS guide](https://tecadmin.net/install-nvm-macos-with-homebrew/).

```shell
nvm ls-remote  # List available Node.js versions
nvm install lts/fermium # node 15.x
nvm use lts/fermium  # Select the Node.js version for this shell
```

Pinning the Node.js version was enough for me to build the `.dmg` package.
