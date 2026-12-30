# n8n-nodes-domaintrips

An [n8n](https://n8n.io) community node for [DomainTrips](https://domaintrips.com): digital infrastructure intelligence for WHOIS, DNS, SSL, email, security and SEO checks on any domain, URL or IP. Graded checks return a score, a letter grade and findings with plain fixes.

Use it to audit client domains, check SSL and DNS before a migration, watch email deliverability, or let an n8n AI Agent run DomainTrips checks as a tool.

## Install

In n8n, open **Settings → Community Nodes → Install**, enter `n8n-nodes-domaintrips` and confirm.

For self-hosted n8n you can also run `npm install n8n-nodes-domaintrips` in your n8n custom folder.

## Credentials

1. Create a free API key at https://domaintrips.com/api-keys.
2. In n8n, add a **DomainTrips API** credential and paste the key.

## Usage

1. Add the **DomainTrips** node.
2. Pick a **Tool** from the list, for example *SSL Checker* or *WHOIS Lookup*. The list loads live from DomainTrips, so new tools appear by themselves.
3. Set the **Input** as JSON:

| Tool | Input |
|---|---|
| WHOIS Lookup | `{"domain": "github.com"}` |
| SSL Checker | `{"host": "github.com"}` |
| Security Headers | `{"url": "https://github.com"}` |
| IP Lookup | `{"query": "8.8.8.8"}` |

You can use expressions in the input, for example `{"domain": "{{ $json.domain }}"}`, to check a list of domains from an earlier step.

The node returns the tool's answer as JSON. Turn on **Options → Include Call Details** to also get the cache flag, credits and request ID.

Every tool, its input and its live price are listed in the [API docs](https://domaintrips.com/docs) and the [unit list](https://api.domaintrips.com/v1/market/catalog).

## AI Agent

The node can be used as a tool by the n8n AI Agent. You can also connect the [DomainTrips MCP server](https://github.com/DomainTrips/domaintrips-mcp) through the **MCP Client Tool** node.

## Cost

Each run uses your normal DomainTrips credits, like any API call. Failed calls are never charged. A free plan is included: https://domaintrips.com/pricing

## Monitoring

The same API key also gives you domain and website monitoring through the DomainTrips API: domain and SSL expiry reminders, uptime checks, alerts and webhooks. See https://domaintrips.com/docs.

## License

MIT
