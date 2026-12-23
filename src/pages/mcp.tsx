import FooterDev from "@/components/FooterDev/FooterDev";
import ParamLink from "@/components/ParamLink";
import YoutubeEmbed from "@/components/common/YouTubeEmbed";
import Image from "next/image";
import { useAos } from "@/hooks/useAos";
import {
  MCP_CASE_STUDIES,
  MCP_CLIENTS,
  MCP_TOOL_GROUPS,
} from "@/constants/Mcp.constants";

const MCP_DOCS = "https://docs.open-metadata.org/latest/how-to-guides/mcp";

export default function McpPage() {
  useAos();

  return (
    <div className="justify-between min-h-screen flex flex-col">
      <div id="layoutDefault">
        <div id="layoutDefault_content">
          <header className="page-header-ui page-header-ui-light bg-white lg:pt-32 max-lg:mt-0">
            <div className="page-header-ui-content pt-5 max-lg:pt-0">
              <div className="container px-10">
                <div className="row gx-5 align-items-center">
                  <div
                    className="col-lg-6 lg:block hidden"
                    data-aos="fade-up"
                    data-aos-delay="100"
                  >
                    <Image
                      loading="eager"
                      alt="OpenMetadata MCP Server"
                      width={1000}
                      className="w-full"
                      height={1000}
                      src="/assets/omd-mcp.webp"
                    />
                  </div>
                  <div className="col-lg-6" data-aos="fade-up">
                    <h1 className="page-header-ui-title font-bold leading-[48px] mb-2">
                      OpenMetadata MCP Server
                    </h1>
                    <p className="page-header-ui-text mb-2 max-md:mt-2">
                      Connect AI assistants to the metadata that explains your data.
                    </p>
                    <p>
                      An AI assistant can write a query, but it doesn&apos;t know which
                      table is trusted, who owns it, or how the business defines
                      revenue. The MCP Server gives Claude, ChatGPT, Cursor, and other
                      MCP clients that context from OpenMetadata. They can search
                      assets, follow lineage, read definitions, and update metadata.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 max-lg:mt-3">
                      <ParamLink
                        className="btn btn-lg btn-primary font-semibold"
                        href={`${MCP_DOCS}/connect`}
                        target="_blank"
                      >
                        Connect a client
                      </ParamLink>
                      <ParamLink
                        className="btn btn-lg btn-outline-primary btn-home-slack font-semibold"
                        href="/blog/introducing-the-model-context-protocol-mcp-in-openmetadata"
                      >
                        Read the blog
                      </ParamLink>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="svg-border-rounded text-light">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 144.54 17.34"
                preserveAspectRatio="none"
                fill="currentColor"
              >
                <path d="M144.54,17.34H0V0H144.54ZM0,0S32.36,17.34,72.27,17.34,144.54,0,144.54,0"></path>
              </svg>
            </div>
          </header>

          <section className="bg-light py-10 px-10">
            <div className="container">
              <div className="row gx-5 align-items-center justify-content-center">
                <div className="col-lg-6">
                  <h2 className="section-header font-semibold mb-4 leading-10">
                    Built In, With the Same Permissions
                  </h2>
                  <p className="text-[18px]">
                    The MCP Server is part of OpenMetadata and is on by default. It
                    uses the same authorization engine as the OpenMetadata APIs, so an
                    assistant can only see and change what its user or bot is allowed to.
                  </p>
                  <p className="text-[18px]">
                    People sign in with OAuth 2.0 and their existing SSO. Unattended
                    agents use a bot token. Administrators can turn on Read-only Mode
                    or disable individual tools.
                  </p>
                  <ParamLink
                    className="btn btn-primary"
                    href={`${MCP_DOCS}/oauth`}
                    target="_blank"
                    name="Read about authentication and access"
                  />
                </div>
                <div className="col-lg-6">
                  <Image
                    alt="Architecture of the MCP Server inside OpenMetadata"
                    width={1000}
                    height={1000}
                    src="/assets/openmetadata-mcp-architecture.webp"
                  />
                </div>
              </div>
            </div>
            <div className="svg-border-rounded text-white">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 144.54 17.34"
                preserveAspectRatio="none"
                fill="currentColor"
              >
                <path d="M144.54,17.34H0V0H144.54ZM0,0S32.36,17.34,72.27,17.34,144.54,0,144.54,0"></path>
              </svg>
            </div>
          </section>

          <section className="bg-white py-10">
            <div className="container px-10">
              <div className="text-center mb-5">
                <h2 className="section-header font-semibold">
                  What an AI Assistant Can Do
                </h2>
                <p className="text-[18px] mb-0">
                  OpenMetadata 2.1 includes 21 MCP tools. The assistant picks the tools
                  it needs to answer a prompt.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {MCP_TOOL_GROUPS.map((group) => (
                  <div key={group.title} className="card h-full">
                    <div className="card-body">
                      <h3 className="text-[20px] font-semibold mb-2">
                        {group.title}
                      </h3>
                      <p className="text-[15px] italic mb-3">
                        &ldquo;{group.prompt}&rdquo;
                      </p>
                      <ul className="list-none p-0 m-0 flex flex-col gap-3">
                        {group.tools.map((tool) => (
                          <li key={tool.name}>
                            <div className="flex flex-wrap items-center gap-2">
                              <code className="text-[14px] text-[#7147E8]">
                                {tool.name}
                              </code>
                              {tool.write && (
                                <span className="text-[12px] font-medium rounded px-2 bg-[#7147E8] text-white">
                                  Write
                                </span>
                              )}
                              {tool.requires && (
                                <span className="text-[12px] font-medium rounded px-2 bg-[#f3eeff] text-[#5b34c9]">
                                  Needs {tool.requires.toLowerCase()}
                                </span>
                              )}
                            </div>
                            <div className="text-[15px]">{tool.description}</div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 text-center">
                <p className="text-[16px]">
                  Tools marked <strong>Write</strong> change metadata. All others only
                  read it. An administrator must enable{" "}
                  <ParamLink
                    className="text-primary font-medium"
                    href="https://docs.open-metadata.org/latest/deployment/semantic-search"
                    target="_blank"
                    name="semantic search"
                  />{" "}
                  and the{" "}
                  <ParamLink
                    className="text-primary font-medium"
                    href="https://docs.open-metadata.org/latest/deployment/rdf-knowledge-graph"
                    target="_blank"
                    name="knowledge graph"
                  />{" "}
                  for the tools that need them.
                </p>
                <ParamLink
                  className="btn btn-primary"
                  href={`${MCP_DOCS}/reference`}
                  target="_blank"
                  name="See the MCP tools reference"
                />
              </div>
            </div>
            <div className="svg-border-rounded text-light">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 144.54 17.34"
                preserveAspectRatio="none"
                fill="currentColor"
              >
                <path d="M144.54,17.34H0V0H144.54ZM0,0S32.36,17.34,72.27,17.34,144.54,0,144.54,0"></path>
              </svg>
            </div>
          </section>

          <section className="bg-light py-10">
            <div className="container px-10">
              <div className="text-center mb-5">
                <h2 className="section-header font-semibold">
                  How Teams Use MCP with OpenMetadata
                </h2>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {MCP_CASE_STUDIES.map((study) => (
                  <div key={study.name} className="card h-full">
                    <div className="card-body flex flex-col">
                      <div className="relative h-14 w-[140px] mb-4">
                        <Image
                          className="object-contain object-left"
                          src={study.logo}
                          alt={study.name}
                          sizes="140px"
                          fill
                        />
                      </div>
                      <h3 className="text-[20px] font-semibold mb-2">
                        {study.title}
                      </h3>
                      <p className="text-[16px]">{study.description}</p>
                      <div className="mt-auto">
                        <ParamLink
                          className="text-primary font-medium"
                          href={study.href}
                        >
                          Read the {study.name} case study
                        </ParamLink>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="svg-border-rounded text-white">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 144.54 17.34"
                preserveAspectRatio="none"
                fill="currentColor"
              >
                <path d="M144.54,17.34H0V0H144.54ZM0,0S32.36,17.34,72.27,17.34,144.54,0,144.54,0"></path>
              </svg>
            </div>
          </section>

          <section className="bg-white py-10">
            <div className="container px-10 text-center">
              <h2 className="section-header font-semibold mb-3">
                Connect Your AI Client
              </h2>
              <p className="text-[18px]">
                Choose a client to open its setup guide. OpenMetadata also works
                alongside other MCP servers in the same client.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {MCP_CLIENTS.map((client) => (
                  <ParamLink
                    key={client.name}
                    className="btn btn-outline-primary font-semibold"
                    href={client.href}
                    target="_blank"
                    name={client.name}
                  />
                ))}
              </div>
            </div>
            <div className="svg-border-rounded text-light">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 144.54 17.34"
                preserveAspectRatio="none"
                fill="currentColor"
              >
                <path d="M144.54,17.34H0V0H144.54ZM0,0S32.36,17.34,72.27,17.34,144.54,0,144.54,0"></path>
              </svg>
            </div>
          </section>

          <section className="bg-light py-10">
            <div className="container px-10">
              <div className="text-center mb-5">
                <h2 className="section-header font-semibold">
                  See MCP in Action
                </h2>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 md:grid-cols-2 gap-6">
                <div className="max-w-lg">
                  <div className="card">
                    <div className="card-body">
                      <YoutubeEmbed videoId="c_xegr1fflY" />
                      <p className="font-semibold mb-0 mt-2">
                        NW: automated data governance with OpenMetadata
                      </p>
                    </div>
                  </div>
                </div>
                <div className="max-w-lg">
                  <div className="card">
                    <div className="card-body">
                      <YoutubeEmbed videoId="Ad3PCGb7abw" />
                      <p className="font-semibold mb-0 mt-2">
                        Pipeline reporting with MCP and Claude
                      </p>
                    </div>
                  </div>
                </div>
                <div className="max-w-lg">
                  <div className="card">
                    <div className="card-body">
                      <YoutubeEmbed videoId="5FqK3Cr9fXI" />
                      <p className="font-semibold mb-0 mt-2">
                        Prompt examples for analysts and business users
                      </p>
                    </div>
                  </div>
                </div>
                <div className="max-w-lg">
                  <div className="card">
                    <div className="card-body">
                      <YoutubeEmbed videoId="ZVMFa2OvU9U" />
                      <p className="font-semibold mb-0 mt-2">
                        Creating glossaries with MCP and Claude
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-center">
                <div className="col-lg-8 items-center justify-items-center text-center">
                  <p className="text-[18px]">
                    Join the{" "}
                    <ParamLink
                      className="text-primary font-medium"
                      href="https://www.meetup.com/openmetadata-meetup-group/"
                      target="_blank"
                      name="OpenMetadata Meetup Group"
                    />{" "}
                    for upcoming MCP sessions.
                  </p>
                </div>
              </div>
            </div>
            <div className="svg-border-rounded text-white">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 144.54 17.34"
                preserveAspectRatio="none"
                fill="currentColor"
              >
                <path d="M144.54,17.34H0V0H144.54ZM0,0S32.36,17.34,72.27,17.34,144.54,0,144.54,0"></path>
              </svg>
            </div>
          </section>

          <section className="bg-white py-10">
            <div className="container px-10">
              <div className="row gx-5 justify-content-center">
                <div className="col-lg-12 text-center">
                  <h2 className="section-header font-semibold mb-4 leading-8">
                    MCP at our Meetups
                  </h2>
                  <p>
                    You can watch all of our previous meetups on&nbsp;
                    <ParamLink
                      className="text-primary font-medium"
                      href="https://www.youtube.com/c/OpenMetadataChannel"
                      target="_blank"
                      name="YouTube"
                    />
                    .
                  </p>
                  <p className="mb-5">
                    Two meetup sessions explain how the MCP Server was built and how it changed.
                  </p>
                  <div className="row gx-5">
                    <div className="col">
                      <div className="card">
                        <div className="card-body">
                          <YoutubeEmbed videoId="AuYBaXC8-M4" />
                          <p className="font-semibold mb-0 mt-2">MCP Introduction, May 2025</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-6 mb-4">
                      <div className="card">
                        <div className="card-body">
                          <YoutubeEmbed videoId="FUlxf-LMxdU" />
                          <p className="font-semibold mb-0 mt-2">
                            MCP Update, June 2025
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
        <FooterDev />
      </div>
    </div>
  );
}
