import Head from "next/head";

// Plain <script> in next/head, not next/script: next/script runs a given id only
// once per session, so after client-side navigation the page kept the first post's
// JSON-LD. next/head replaces the tag (same key) on every page.
const StructuredData = ({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) => (
  <Head>
    <script
      key="structured-data"
      type="application/ld+json"
      // Escape "<" so a title containing "</script>" can't end the tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  </Head>
);

export default StructuredData;
