---
title: 'Semantic Layer FAQ: 14 Questions on Catalogs, BI and AI'
description: 'Answers to the semantic layer questions data teams ask most: Power BI semantic models, Snowflake semantic views, catalogs, and how AI agents use them.'
cluster: Ontology and Semantics
image: /assets/learning-center/banner/semantic-layer-faq.webp
date: '2026-12-10'
slug: semantic-layer-faq
faqSchema: true
---

# Semantic Layer FAQ: 14 Questions on Catalogs, BI and AI

This FAQ covers what data teams ask when they connect semantic layers, such as Power BI semantic models and Snowflake semantic views, to a data catalog so AI agents can use them. We start with the basics, then rank the rest by how often they came up on our own calls with practitioners. Each answer takes a few paragraphs.

This is part of a series of articles about <a href="https://open-metadata.org/learning-center/metadata-management" className="md-link">metadata management</a>.

**In this article:**

* [What is a semantic layer, and what does semantics mean for data?](#what-is-a-semantic-layer-and-what-does-semantics-mean-for-data)
* [What is the difference between a semantic layer and a context layer?](#what-is-the-difference-between-a-semantic-layer-and-a-context-layer)
* [How do you catalog Power BI semantic models?](#how-do-you-catalog-power-bi-semantic-models)
* [Why does a semantic layer matter for AI agents and LLMs?](#why-does-a-semantic-layer-matter-for-ai-agents-and-llms)
* [Is OpenMetadata a semantic layer?](#is-openmetadata-a-semantic-layer)
* [How do Snowflake semantic views get into a data catalog?](#how-do-snowflake-semantic-views-get-into-a-data-catalog)
* [What is the difference between a data catalog and a semantic layer?](#what-is-the-difference-between-a-data-catalog-and-a-semantic-layer)
* [Should the semantic layer live in each BI tool or be universal?](#should-the-semantic-layer-live-in-each-bi-tool-or-be-universal)
* [How do semantic models feed an ontology or knowledge graph?](#how-do-semantic-models-feed-an-ontology-or-knowledge-graph)
* [How do AI agents query a semantic layer?](#how-do-ai-agents-query-a-semantic-layer)
* [What is the difference between a semantic layer, a semantic model and a semantic view?](#what-is-the-difference-between-a-semantic-layer-a-semantic-model-and-a-semantic-view)
* [How do you keep semantic definitions governed and in sync?](#how-do-you-keep-semantic-definitions-governed-and-in-sync)
* [Where should metric and KPI definitions live?](#where-should-metric-and-kpi-definitions-live)
* [How does a business glossary relate to a semantic layer?](#how-does-a-business-glossary-relate-to-a-semantic-layer)

## What is a semantic layer, and what does semantics mean for data?

A semantic layer translates raw tables and columns into the business terms people use, such as revenue, active customer and churn, with one agreed calculation for each. Every tool that reads from it computes "revenue" the same way.

Semantics means what the data refers to in business terms. A column called `cust_acct_bal_amt` is the data; "customer account balance, in dollars, at end of day" is its semantics. That meaning shows up in several places: column descriptions, glossary terms, metric definitions in a semantic layer, and ontologies that relate concepts to each other. They work best when you connect them instead of keeping them in separate tools. For a full introduction, see [What Is a Semantic Layer?](https://www.getcollate.io/learning-center/semantic-layer)

## What is the difference between a semantic layer and a context layer?

A semantic layer standardizes metric calculations. A context layer gives AI everything it needs to use data correctly: definitions, plus ownership, lineage, quality, usage, policies and relationships across the whole data estate. The semantic layer is one input to a context layer.

The distinction matters for AI projects. An agent with only a semantic layer can calculate a metric consistently but can't tell whether the underlying table failed a quality check this morning. For more, see [How Is a Context Layer Different from a Semantic Layer?](https://www.getcollate.io/learning-center/how-is-a-context-layer-different-from-a-semantic-layer)

## How do you catalog Power BI semantic models?

Ingest them with the rest of your Power BI metadata, so the measures, the tables behind them and the reports that use them show up as connected assets. The goal is to answer two questions from the catalog: where a DAX measure gets its data, and which reports break if it changes.

What to bring in:

- **Semantic models (datasets)** with their tables and columns.
- **Measures**, with the DAX formula kept as the definition.
- **Lineage** from source tables through the semantic model to reports.

OpenMetadata's [Power BI connector](https://docs.open-metadata.org/v2.1.x/connectors/dashboard/powerbi) maps datasets, dataflows and datamarts to data models with their tables and columns, and can parse table- and column-level DAX expressions when the Power BI admin settings allow it. With **Include Metrics** turned on, each visible measure becomes a Metric entity that stores its DAX formula.

## Why does a semantic layer matter for AI agents and LLMs?

An LLM can write SQL, but it can't know which definition your business uses. Ask an agent for "revenue last quarter" and it may find dozens of revenue columns. A semantic layer gives it one governed calculation to use, so different people asking the same question get the same number.

The semantic layer narrows the choice of metric. Agents also need context the semantic layer usually doesn't hold: which tables are certified, who owns them, how fresh they are, and how concepts relate across domains. That broader context usually lives in the data catalog, which is why the two get connected.

For a longer look at the gap, see [Why Semantics Will Determine AI Success](https://open-metadata.org/blog/2026-predictions-why-semantics-will-determine-ai-success).

## Is OpenMetadata a semantic layer?

OpenMetadata is an open-source catalog for your semantic layers, not a query engine: it doesn't compute metrics at query time. It catalogs your semantic layers and links their metrics to tables, owners, glossary terms and lineage.

What OpenMetadata does:

- **Ingests semantic definitions** from the tools that hold them: LookML and Power BI measures as Metric entities, and Snowflake semantic views as tables.
- **Documents metrics** as their own entity, with the meaning, the formula, the owner and lineage to the columns they come from. A Metric records the definition; your database or BI tool still calculates the value.
- **Links metrics to business meaning** through glossary terms and ontology concepts.
- **Serves all of it to AI agents** through its MCP server.

A team can keep its semantic layer where it is and use OpenMetadata as the one place to look up every definition. If you need an open-source engine that computes metrics, projects such as Cube, dbt MetricFlow and Malloy fill that role.

## How do Snowflake semantic views get into a data catalog?

A catalog ingests them like other Snowflake objects, but needs to recognize them as semantic views so people can tell them apart from ordinary tables and views. Once they're cataloged, you can document them, attach owners and glossary terms, and trace their lineage.

In OpenMetadata, the [Snowflake connector](https://docs.open-metadata.org/v2.1.x/connectors/database/snowflake) has an **Include Semantic Views** option. The connector assigns the `SemanticView` table type to the semantic views it ingests. The option is off by default, and because semantic views are a Snowflake Enterprise edition feature, it only applies to Enterprise accounts.

## What is the difference between a data catalog and a semantic layer?

A semantic layer defines how to calculate business metrics. A data catalog records what data exists, what it means, who owns it, how it flows and whether it can be trusted. Most teams need both. The semantic layer produces the number; the catalog shows where it comes from and whether to trust it.

| | Semantic layer | Data catalog |
|---|---|---|
| **Main job** | Consistent metric calculation | Discovery, meaning, ownership, lineage, trust |
| **Scope** | Metrics and the tables they use | Every data asset across the stack |
| **Runs queries?** | Yes, usually | No |

The two connect well. The catalog can ingest the semantic layer's definitions, so they become searchable and governed alongside everything else. For why catalogs haven't replaced semantic layers, see [Why Aren't Data Catalogs Used as Semantic Layers?](https://www.getcollate.io/learning-center/why-arent-data-catalogs-used-as-semantic-layers)

## Should the semantic layer live in each BI tool or be universal?

A universal layer is the goal, but most organizations run several BI tools, each with its own semantic model. Rebuilding every definition in one universal layer is a large project. Until it's done, Power BI, Looker and a warehouse view can each define the same metric differently.

Two practical steps help in the meantime. Catalog every BI tool's definitions in one place, so you can spot metrics that two tools define differently. And watch open standards for exchanging semantic definitions, such as the Open Semantic Interchange (OSI) initiative, which aims to let semantic models move between tools instead of being locked into one.

For a comparison of semantic layer products, see [Semantic Layer Platforms](https://www.getcollate.io/learning-center/semantic-layer-platforms).

## How do semantic models feed an ontology or knowledge graph?

The semantic model supplies the calculations and the ontology supplies the meaning around them. A semantic model knows that Net Revenue is gross revenue minus refunds. An ontology knows that Net Revenue is a Financial Metric, is reported to Finance and is regulated by revenue-recognition rules.

When both are connected through the catalog, an agent can go from a business question to a governed concept, from the concept to the metric definition, and from the metric to the tables it reads.

In OpenMetadata, ingested measures become Metric entities that link to glossary terms, and the [RDF knowledge graph](https://docs.open-metadata.org/v2.1.x/how-to-guides/ontology) projects metrics, terms and assets into one graph you can query. For when an ontology can and can't stand in for a semantic layer, see [Can an Ontology Replace a Semantic Layer?](https://www.getcollate.io/learning-center/can-ontology-replace-a-semantic-layer) Our [Enterprise Ontology FAQ](https://open-metadata.org/learning-center/enterprise-ontology-faq) covers the ontology side.

## How do AI agents query a semantic layer?

Through an API. Most semantic layers expose REST, GraphQL or SQL endpoints, and newer ones add MCP servers so agents can discover metrics and request them by name instead of writing raw SQL.

Agents also need to find the right metric before they query it. That is a metadata problem: searching definitions, reading descriptions, checking owners and certification. A catalog's MCP server fills that role.

OpenMetadata's [MCP server](https://docs.open-metadata.org/v2.1.x/how-to-guides/mcp) lets agents search the catalog, including metric definitions, glossary terms and lineage, before they query a source system.

## What is the difference between a semantic layer, a semantic model and a semantic view?

A semantic layer is the overall approach of defining business metrics once for every tool. A semantic model is one set of those definitions, usually inside a single tool, such as a Power BI semantic model. A semantic view is a database object that stores semantic definitions in the warehouse itself, such as a Snowflake semantic view.

Vendors use the terms differently, so they overlap. In practice, a team's semantic layer often spans several semantic models and semantic views across BI tools and the warehouse, which is one reason to catalog them in one place.

OpenMetadata ingests Power BI semantic models as data models, with their measures as Metric entities, and Snowflake semantic views as tables with the `SemanticView` type.

## How do you keep semantic definitions governed and in sync?

Give each definition an owner, keep one approved version, and detect when copies drift. Drift is the usual failure: a metric gets redefined in a new dashboard and nobody notices that it no longer matches the original.

Practices that help:

- **One owner per metric**, recorded where people look it up.
- **An approval step** before a definition changes.
- **Ingest definitions from every tool** so duplicates and differences are visible.
- **Lineage from each metric to its source columns**, so you can see what a change affects.

OpenMetadata supports these with owners on metrics, reviewers and an [approval workflow](https://docs.open-metadata.org/v2.1.x/how-to-guides/data-governance/glossary/approval) on glossary terms, and [metric lineage](https://docs.open-metadata.org/v2.1.x/how-to-guides/data-governance/metrics) down to the column level.

## Where should metric and KPI definitions live?

The calculation lives where it runs: the semantic layer, the warehouse or the BI tool. The meaning (what the metric measures, who owns it and which business term it represents) belongs in the catalog, linked to every place the metric is calculated.

Keeping the meaning in one place gives you a single page that answers "what is this metric and where does it come from", even when three tools calculate it. It also gives AI agents one definition to look up instead of guessing between copies.

OpenMetadata's [Metric entity](https://docs.open-metadata.org/v2.1.x/how-to-guides/data-governance/metrics) is built for this. It stores the name, description, expression, granularity, unit and owner, and links to glossary terms, data assets and other metrics.

## How does a business glossary relate to a semantic layer?

The glossary defines the business terms in plain language. The semantic layer implements some of those terms as calculations. Linking them lets a reader move from "Active Customer" in the glossary to the exact formula that computes it, and back.

Unlinked, the two drift: the glossary describes one definition while a dashboard computes another. Linking them puts a definition change in front of both owners.

In OpenMetadata, you can attach glossary terms to metrics, tables and columns, so the plain-language definition and the implementation sit side by side. See the [glossary guide](https://docs.open-metadata.org/v2.1.x/how-to-guides/data-governance/glossary).
