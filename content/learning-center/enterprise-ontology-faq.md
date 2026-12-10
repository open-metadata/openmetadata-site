---
title: 'Building an Enterprise Ontology: 16 Questions Data Teams Ask'
description: 'Answers to what data teams ask most when building an enterprise ontology: where to start, mapping tables to concepts, AI-generated ontologies and agents.'
cluster: Ontology and Semantics
image: /assets/learning-center/banner/enterprise-ontology-faq.webp
date: '2026-12-10'
slug: enterprise-ontology-faq
faqSchema: true
---

# Building an Enterprise Ontology: 16 Questions Data Teams Ask

This FAQ covers what data and governance teams ask most often when they start building an enterprise ontology: where to begin, how to map tables to concepts, whether AI can generate one, and how agents use it. We start with the basics, then rank the rest by how often they came up on our own calls with practitioners. Each answer takes a few paragraphs.

This is part of a series of articles about <a href="https://open-metadata.org/learning-center/metadata-management" className="md-link">metadata management</a>.

**In this article:**

* [What is an enterprise ontology?](#what-is-an-enterprise-ontology)
* [What is an enterprise ontology used for?](#what-is-an-enterprise-ontology-used-for)
* [How do you build an enterprise ontology, and where do you start?](#how-do-you-build-an-enterprise-ontology-and-where-do-you-start)
* [How do you map tables and columns to ontology concepts?](#how-do-you-map-tables-and-columns-to-ontology-concepts)
* [Can AI generate an enterprise ontology?](#can-ai-generate-an-enterprise-ontology)
* [How do AI agents use an enterprise ontology?](#how-do-ai-agents-use-an-enterprise-ontology)
* [What is the difference between an ontology, a business glossary and a taxonomy?](#what-is-the-difference-between-an-ontology-a-business-glossary-and-a-taxonomy)
* [Can you start from an industry standard ontology like FIBO?](#can-you-start-from-an-industry-standard-ontology-like-fibo)
* [Can you import an existing OWL or RDF ontology?](#can-you-import-an-existing-owl-or-rdf-ontology)
* [What is the difference between an ontology and a knowledge graph?](#what-is-the-difference-between-an-ontology-and-a-knowledge-graph)
* [Who owns an enterprise ontology, and how do you govern it?](#who-owns-an-enterprise-ontology-and-how-do-you-govern-it)
* [Should you have one enterprise ontology or many domain ontologies?](#should-you-have-one-enterprise-ontology-or-many-domain-ontologies)
* [Where do metrics and KPIs fit in an ontology?](#where-do-metrics-and-kpis-fit-in-an-ontology)
* [How do you visualize and explore an ontology?](#how-do-you-visualize-and-explore-an-ontology)
* [What tools do you need to build an enterprise ontology?](#what-tools-do-you-need-to-build-an-enterprise-ontology)
* [Does OpenMetadata support ontologies?](#does-openmetadata-support-ontologies)

## What is an enterprise ontology?

An enterprise ontology is a formal, machine-readable model of the concepts your business runs on, such as Customer, Account and Product, along with how they relate and which rules apply to them. For AI agents, it is the semantic context that tells them what the data means and how one thing relates to another.

This article uses the data-management sense, not Jan Dietz's enterprise-modeling method of the same name. For a longer look at where a vocabulary becomes an ontology, see [What Counts as an Ontology?](https://www.getcollate.io/blog/what-counts-as-an-ontology)

## What is an enterprise ontology used for?

An enterprise ontology gives every system and every team one shared, machine-readable definition of the business. The most common uses:

- **Grounding AI agents and text-to-SQL**, so answers use the governed definition of a metric rather than the closest column name.
- **Impact analysis**, such as finding every report that depends on a concept before its definition changes.
- **Regulatory and data governance work**, such as tracing which assets hold a regulated concept.
- **Integration and migration**, because concepts survive when tables are renamed or warehouses change.

## How do you build an enterprise ontology, and where do you start?

Start small: pick one business domain with a question people already argue about, such as "what counts as an active customer?", and model only the concepts that question needs. Most teams can start from the business glossary they already have.

A practical order:

1. **Reuse before you invent.** Adopt the parts of your industry's published standard that fit, such as FIBO for finance.
2. **Define a small set of enterprise concepts** the way your organization actually uses them.
3. **Connect the concepts with typed relationships**, such as "calculated from" or "part of", instead of a generic "related to".
4. **Bind the concepts to real tables and columns**, so the model points at data people use.
5. **Publish a version** that people and agents can rely on, then iterate.

The hard part is getting two teams to agree on one definition, so plan for review and ownership from the first week.

## How do you map tables and columns to ontology concepts?

You bind each concept to the data assets that hold its instances: tables, columns, dashboards and pipelines. This mapping lets people and agents query the ontology for real data. Without it, the model can't say where any of the data lives.

In practice, most teams map in two passes. First, tag the obvious assets by hand, starting with critical data elements and the tables behind executive reporting. Then use suggestions (name matching, lineage, or AI-proposed links) to cover the long tail, with a person approving each one.

In [OpenMetadata](https://docs.open-metadata.org/v2.1.x/how-to-guides/ontology), you assign glossary terms to tables, columns and dashboards the same way you already tag assets, and ontology concepts carry a list of bound data assets through the API. That join between the concept and the physical catalog is what the knowledge graph later traverses.

## Can AI generate an enterprise ontology?

AI can draft much of an ontology: concepts from table and column names, relationships between terms, and matches to an external standard. Choosing which of three "revenue" definitions Finance signs off on is a decision for people.

In practice, treat every generated concept, relationship and mapping as a suggestion that a person reviews before it goes into a published version.

OpenMetadata follows this pattern. Its ontology API includes AI endpoints that propose relationships, propose mappings to external concepts, and generate draft change sets, all as reviewable proposals rather than direct edits. To use these endpoints, enable the RDF knowledge graph and configure an LLM provider. See the [ontology API reference](https://docs.open-metadata.org/v2.1.x/how-to-guides/ontology/api).

## How do AI agents use an enterprise ontology?

Agents use an ontology to resolve meaning before they touch data. When someone asks "what was revenue last quarter?", an agent can find dozens of tables with a revenue column. The ontology tells it which concept the business means, how that concept is calculated, and which tables are bound to it, so it picks the right source instead of the most similar name.

Agents reach the ontology through an API, through exported files (Turtle, JSON-LD and other RDF formats), or through MCP tools that let them query it directly. Graph-shaped questions also become answerable: "which dashboards break if this column changes?" is a traversal over typed edges, not a similarity search.

OpenMetadata exposes this through its [MCP server](https://docs.open-metadata.org/v2.1.x/how-to-guides/ontology/ai-agents). An `ontology_describe` tool works with any ontology. Tools such as `sparql_query`, `entity_neighborhood`, `find_by_tag` and `shacl_validate` work once the RDF knowledge graph is enabled.

## What is the difference between an ontology, a business glossary and a taxonomy?

A glossary gives agreed names and definitions. A taxonomy arranges terms in a single hierarchy. An ontology adds many typed relationships, properties and rules on top, which makes the model something software can reason over.

| | What it gives you | Example |
|---|---|---|
| **Business glossary** | Agreed names and definitions | "Churn Rate: the share of customers who cancel in a period" |
| **Taxonomy** | One hierarchy | Retention > Churn > Voluntary Churn |
| **Ontology** | Typed relationships, properties and rules | Churn Rate is calculated from Cancelled Subscriptions and is part of Retention |

Most enterprise ontologies start as a glossary that gains structure over time, which is why many teams model their first ontology in the glossary they already maintain. For a deeper take on where the line sits, see [What Counts as an Ontology?](https://www.getcollate.io/blog/what-counts-as-an-ontology)

## Can you start from an industry standard ontology like FIBO?

Yes, and for regulated industries it is usually the right place to start. Standards such as FIBO (finance), HL7 FHIR (healthcare) and GS1 (retail and supply chain) already model the core concepts of their industries. Starting from one saves months of definition work and makes your model interoperable with partners and regulators who use the same vocabulary.

Use the standard as a foundation, not as the finished model. Install the modules you need, then add your organization's own concepts on top and map them to the standard where they match. Upper ontologies such as BFO serve the same role one level higher, as a shared skeleton for domain models.

In OpenMetadata, the ontology API includes library-pack endpoints for installing standards. [Collate's Ontology Studio](https://www.getcollate.io/ontology-studio) adds a browsable library of 16 packs, including FIBO, HL7 FHIR, GS1 and the Industrial Ontologies Foundry.

## Can you import an existing OWL or RDF ontology?

Yes. If your team already built an ontology in a tool such as Protégé, you can bring it in rather than rebuild it. The common exchange formats are Turtle, RDF/XML, N-Triples and JSON-LD, all serializations of the same RDF model, plus SKOS for vocabularies and simple CSV for lists of terms.

Check two things before you import. First, how the tool handles conflicts with what you already have: a good import previews the changes before applying them. Second, whether it keeps the original typing, so OWL classes stay classes and SKOS concepts stay concepts.

OpenMetadata's ontology API previews an RDF or CSV import as a list of proposed changes before saving anything, and exports releases as Turtle, RDF/XML, N-Triples, JSON-LD, SKOS or CSV. See the [ontology API reference](https://docs.open-metadata.org/v2.1.x/how-to-guides/ontology/api).

## What is the difference between an ontology and a knowledge graph?

The ontology is the blueprint and the knowledge graph is the building. An ontology defines the kinds of things that exist and how they can relate: Customer, Account, "holds", "is regulated by". A knowledge graph fills that structure with actual instances: this table, that column, this dashboard, connected by real edges.

For data teams, the useful knowledge graph combines both layers: the business concepts from the ontology and the catalog's assets, owners, tags and lineage. That combination lets you ask questions neither layer answers alone, such as "every table holding a regulated concept that flows to a system outside the EU".

OpenMetadata stores ontologies as ordinary catalog entities. Its [RDF knowledge graph](https://docs.open-metadata.org/v2.1.x/how-to-guides/ontology) projects the ontology and every other catalog entity into a triple store that you can query with SPARQL.

## Who owns an enterprise ontology, and how do you govern it?

Business teams own the definitions, and a data team maintains the model and its mappings. In most organizations that means a small group of domain owners who approve definitions, plus a data governance or architecture team that runs the model, the mappings and the release process.

Governance looks a lot like software release management:

- **Owners and reviewers** for each ontology, so every change has someone accountable.
- **Drafts and releases**, so people edit a working copy and publish versioned snapshots that consumers can rely on.
- **An approval step** before a release goes live.

OpenMetadata builds this in. Each ontology has owners and reviewers, edits collect on a working draft, and publishing creates a numbered, immutable release that goes through the approval workflow when reviewers are set. See [core concepts](https://docs.open-metadata.org/v2.1.x/how-to-guides/ontology/concepts).

## Should you have one enterprise ontology or many domain ontologies?

Use both: a small shared enterprise ontology, with domain ontologies that build on it. A single giant ontology becomes a bottleneck, and fully separate domain ontologies drift apart until "Customer" means five things again.

A three-layer structure works well:

| Layer | What it holds |
|---|---|
| **Foundational** | Industry and upper standards, such as FIBO. Rarely edited. |
| **Enterprise** | Your organization-wide concepts: Customer, Account, Product. |
| **Domain** | Models for one domain or project that reuse the enterprise concepts. |

OpenMetadata labels every ontology with one of three layers (L1, L2, L3) that match this structure, and new ontologies default to the domain layer.

## Where do metrics and KPIs fit in an ontology?

Metrics belong in the ontology as concepts with relationships, not just as formulas. "Churn Rate is calculated from Active Subscriptions and Cancelled Subscriptions and is part of Retention" is a statement software can reason over, which a formula in a BI tool can't offer.

Modeling metrics this way answers two common questions: which inputs a metric depends on, so you know what a definition change will break, and which governed definition an agent should use when someone asks for the number.

In OpenMetadata, a [Metric](https://docs.open-metadata.org/v2.1.x/how-to-guides/data-governance/metrics) is its own entity that links to glossary terms, data assets and other metrics, with lineage down to the column it is calculated from.

## How do you visualize and explore an ontology?

Use a graph view. A flat list of terms hides the relationships that make an ontology useful, while a graph shows clusters, hierarchies and terms with no relationships at all, which are often the first gaps to fix.

Useful views include one view per domain, a hierarchy view for following parent and child terms, and a cross-domain view that shows only the links between domains.

OpenMetadata's [Ontology Explorer](https://docs.open-metadata.org/v2.1.x/how-to-guides/data-governance/ontology) renders the glossary as an interactive graph, with Overview, Hierarchy and Cross Glossary modes, a toggle that shows the data assets tagged with each term, and export to PNG or SVG. It is a Beta feature.

## What tools do you need to build an enterprise ontology?

Most teams combine an editor for concepts and relationships with standard import and export, a review and release process, a link to the data catalog and, for graph queries, a triple store.

What to look for:

- An editor for concepts, relationships and rules, such as Protégé.
- Import and export in OWL, RDF and SKOS, so you can reuse industry standards and move the model between tools.
- Drafts, reviewers and versioned releases that consumers can rely on.
- Links from each concept to the tables, columns and dashboards that hold its data.
- A triple store with SPARQL, for questions that cross the model and the data.

OpenMetadata's open-source ontology APIs and optional RDF knowledge graph cover import and export, releases, catalog binding and graph queries. Collate's [Ontology Studio](https://www.getcollate.io/ontology-studio) adds the visual editor.

## Does OpenMetadata support ontologies?

Yes. OpenMetadata treats enterprise ontologies as first-class entities with concepts, typed relationships, properties, constraints, mappings to external standards and versioned releases, and you manage them through open REST APIs. The model maps to OWL and SKOS, so it stays interoperable with other semantic tools.

What is included in open source:

- The **Ontology Explorer**, a read-only graph view of your glossary and its relationships.
- **Ontology APIs** for concepts, relationships, constraints, import, export, releases and AI proposals.
- An optional **RDF knowledge graph** that adds catalog-wide SPARQL, inference, SHACL validation and the knowledge-graph MCP tools.

Collate, the managed platform built on OpenMetadata, adds [Ontology Studio](https://www.getcollate.io/ontology-studio), a visual workspace for authoring, reviewing and publishing ontologies, including the standards library. For background on how ontologies ground AI in OpenMetadata, read [Ground Your AI in Standards-Based Knowledge with Ontology Explorer](https://open-metadata.org/blog/ground-your-ai-in-standards-based-knowledge-with-ontology-explorer).
