---
version: alpha
name: Ledger admin
description: A finance operator's view of which sample invoices are overdue.
omitted:
  - section: Voice & Content Strategy
    reason: Sample data only. Every number on screen is labeled sample.
colors:
  paper: "#f6f4ef"
  ink: "#1c1915"
  muted: "#5c564c"
  line: "#e4dfd6"
  primary: "#355e49"
  primary-ink: "#f6f4ef"
typography:
  body:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  amount:
    fontFamily: IBM Plex Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "'tnum'"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.body}"
---

## Overview

- Surface: admin
- Who: a finance operator checking what has not been paid
- Job: see which sample invoices are overdue and open one
- Dials: variance 4 / motion 2 / density 8
- Decision: the overdue count, computed from the sample rows, is the only figure. Metric cards were cut.
- Source: shadcn sidebar (variant sidebar) and TanStack Table. Every number on screen is labeled sample.

## Colors

Six named colors. The accent is the `primary` token. Paper and ink are tinted, not pure white and black.

## Typography

IBM Plex Sans for text, IBM Plex Mono for amounts.

## Layout

The sidebar stays put and the invoice list scrolls. The one primary action is New invoice.

## Components

`button-primary` is New invoice.
