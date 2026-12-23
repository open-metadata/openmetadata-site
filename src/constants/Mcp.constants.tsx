export interface McpTool {
  name: string;
  description: string;
  // Changes metadata in OpenMetadata. Read-only Mode blocks these tools.
  write?: boolean;
  // Feature an administrator must enable before the tool returns results or is listed.
  requires?: "Semantic search" | "Knowledge graph";
}

export interface McpToolGroup {
  title: string;
  prompt: string;
  tools: McpTool[];
}

// Matches the tools in the MCP Tools Reference for OpenMetadata 2.1:
// https://docs.open-metadata.org/latest/how-to-guides/mcp/reference
export const MCP_TOOL_GROUPS: McpToolGroup[] = [
  {
    title: "Find Data",
    prompt: "Which tables contain customer orders, and who owns them?",
    tools: [
      {
        name: "search_metadata",
        description: "Finds assets by keyword, owner, tag, tier, or service.",
      },
      {
        name: "semantic_search",
        description: "Finds assets by meaning when the exact name is unknown.",
        requires: "Semantic search",
      },
      {
        name: "get_entity_details",
        description: "Reads the full details of up to 10 assets in one call.",
      },
    ],
  },
  {
    title: "Understand Business Context",
    prompt: "How does the finance team define net revenue?",
    tools: [
      {
        name: "find_context",
        description:
          "Searches glossary terms, metrics, and Context Center articles.",
        requires: "Semantic search",
      },
      {
        name: "get_concept_context",
        description:
          "Links a glossary term or metric to its definition, tables, and columns.",
      },
      {
        name: "company_context",
        description: "Reads approved notes extracted from Context Center files.",
        requires: "Semantic search",
      },
      {
        name: "get_persona_context",
        description: "Reads the AI context an administrator set for a persona.",
      },
      {
        name: "get_user_context",
        description: "Reads the current user's teams, roles, domains, and assets.",
      },
    ],
  },
  {
    title: "Trace Lineage",
    prompt: "What depends on this table if I change it?",
    tools: [
      {
        name: "get_entity_lineage",
        description: "Shows what feeds an asset and what depends on it.",
      },
      {
        name: "root_cause_analysis",
        description:
          "Traces a data quality failure upstream and lists affected assets.",
      },
      {
        name: "create_lineage",
        description: "Adds a lineage connection between two assets.",
        write: true,
      },
    ],
  },
  {
    title: "Check Data Quality",
    prompt: "Add a test that fails when order_id is empty.",
    tools: [
      {
        name: "get_test_definitions",
        description: "Lists the test types available for tables and columns.",
      },
      {
        name: "create_test_case",
        description: "Adds a data quality test to a table or column.",
        write: true,
      },
    ],
  },
  {
    title: "Create and Update Metadata",
    prompt: "Add a description to each column in the payments table.",
    tools: [
      {
        name: "describe_entity_type",
        description: "Lists the fields needed to create an entity.",
      },
      {
        name: "create_entity",
        description: "Creates an entity, such as a glossary term or a metric.",
        write: true,
      },
      {
        name: "patch_entity",
        description: "Updates descriptions, tags, owners, and other fields.",
        write: true,
      },
    ],
  },
  {
    title: "Query the Knowledge Graph",
    prompt: "Show every asset tagged as sensitive personal data.",
    tools: [
      {
        name: "ontology_describe",
        description: "Reads the OpenMetadata ontology, in full or by class.",
      },
      {
        name: "find_by_tag",
        description: "Finds all entities with a given tag or glossary term.",
        requires: "Knowledge graph",
      },
      {
        name: "entity_neighborhood",
        description: "Shows the entities connected to a given entity.",
        requires: "Knowledge graph",
      },
      {
        name: "sparql_query",
        description: "Runs a read-only SPARQL query.",
        requires: "Knowledge graph",
      },
      {
        name: "shacl_validate",
        description: "Checks graph data against SHACL rules.",
        requires: "Knowledge graph",
      },
    ],
  },
];

// Every claim below comes from the linked case study.
export const MCP_CASE_STUDIES = [
  {
    name: "NW",
    logo: "/assets/testimonials/nw-logo.jpeg",
    title: "Lineage, glossary terms, and Grafana dashboards from prompts",
    description:
      "NW, a French electricity storage company, connects LLMs to OpenMetadata through MCP. The team uses prompts to search data, create lineage, and write glossary terms. By combining several MCP servers, it also creates Grafana dashboards.",
    href: "/case-study/nw",
  },
  {
    name: "FDNY",
    logo: "/assets/testimonials/fdny-logo.webp",
    title: "Staffing answers in minutes, without SQL",
    description:
      "The Fire Department of New York connected Claude to the OpenMetadata MCP Server, so business users can ask questions in plain English. During a snowstorm, the team compared fire and EMS staffing in minutes, with no developer involved.",
    href: "/case-study/fdny",
  },
  {
    name: "Wix",
    logo: "/assets/testimonials/wix.webp",
    title: "The right metadata for each AI agent",
    description:
      "Wix uses the OpenMetadata MCP Server to give its AI agents only the metadata they need, such as descriptions, columns, and queries. Its agents find the right tables and return an answer in about one minute.",
    href: "/case-study/wix",
  },
];

const MCP_DOCS = "https://docs.open-metadata.org/latest/how-to-guides/mcp";

export const MCP_CLIENTS = [
  { name: "Claude", href: `${MCP_DOCS}/claude` },
  { name: "Claude Code", href: `${MCP_DOCS}/claude-code` },
  { name: "ChatGPT", href: `${MCP_DOCS}/chatgpt` },
  { name: "Codex", href: `${MCP_DOCS}/codex` },
  { name: "Cursor", href: `${MCP_DOCS}/cursor` },
  { name: "VS Code", href: `${MCP_DOCS}/vscode` },
  { name: "Gemini CLI", href: `${MCP_DOCS}/gemini` },
  { name: "Goose", href: `${MCP_DOCS}/goose` },
  { name: "Databricks Genie", href: `${MCP_DOCS}/databricks` },
  { name: "Snowflake Cortex", href: `${MCP_DOCS}/snowflake-cortex` },
];
