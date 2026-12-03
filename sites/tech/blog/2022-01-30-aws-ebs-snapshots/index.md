---
title: AWS Free Tier and a Packer Tutorial
date: 2022-01-30
description: Using the AWS Free Tier? Have you set up billing alarms?
slug: aws-ebs-snapshot
authors: [a.horbach]
tags: [aws, cloud, packer, billing]
hide_table_of_contents: false
---
# AWS Free Tier and a Packer Tutorial

## Background

When I was learning AWS from a YouTube playlist, I built a VPC across two Availability Zones with several subnets. The private subnets used NAT gateways. The course never mentioned that NAT gateways were outside the Free Tier. The two gateways cost me about **$6** in a couple of days. That stung, so I set up a billing alarm.

:::info #!NOTE
Here's the [ADV-IT course](https://www.youtube.com/watch?v=8jbx8O3wuLg&list=PLg5SS_4L6LYsxrZ_4xE_U95AtGsIB96k9).
:::

## What happened

I had recently been [learning to build artifacts with Packer](../2022-01-28-self-vagrant-box.mdx). After experimenting on AWS, I deleted all the AMIs in the relevant region through the console and moved on.

A week later I saw another email from AWS. My personal Gmail sometimes gets billing reports from them, usually empty, and invitations to [re:Invent](https://reinvent.awsevents.com/).

![alert](./aws-ebs-snapshot-warn.png)

I'd used 85% of my Free Tier allowance for EBS snapshots.

:::info
The [AWS Free Tier page](https://aws.amazon.com/free/) lists the monthly allowances for each resource.
:::

It turns out Packer had created these snapshots alongside the AMIs.

![snapshots](./aws-console.png)

:::tip Lessons learned
- Start by setting up a non-root identity. Then set up [billing alerts](https://www.youtube.com/watch?v=XNeAH4dch0g). I'd pick a 50% threshold because I burned through my allowance fast.
- If you're writing a tutorial, call out which resources fall outside the Free Tier and which have tight limits.
:::

<!--truncate-->
