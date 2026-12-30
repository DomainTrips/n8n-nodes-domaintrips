'use strict';

// Loads the node outside n8n and runs one real call. Needs DOMAINTRIPS_API_KEY.
const { DomainTrips } = require('../dist/nodes/DomainTrips/DomainTrips.node.js');
const { DomainTripsApi } = require('../dist/credentials/DomainTripsApi.credentials.js');

async function http(o) {
  const res = await fetch(o.url, {
    method: o.method,
    headers: { 'Content-Type': 'application/json', ...(o.headers || {}) },
    body: o.body ? JSON.stringify(o.body) : undefined,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  return res.json();
}

(async () => {
  const node = new DomainTrips();
  const cred = new DomainTripsApi();
  const tools = await node.methods.loadOptions.getTools.call({ helpers: { httpRequest: http } });
  const params = { tool: 'whois-lookup', input: '{"domain":"github.com"}', 'options.includeMeta': false };
  const ctx = {
    getInputData: () => [{ json: {} }],
    getNodeParameter: (k, i, d) => (k in params ? params[k] : d),
    getNode: () => ({ name: 'DomainTrips' }),
    continueOnFail: () => false,
    helpers: {
      httpRequestWithAuthentication: async (_name, o) =>
        http({ ...o, headers: { 'X-API-Key': process.env.DOMAINTRIPS_API_KEY } }),
    },
  };
  const out = await node.execute.call(ctx);
  console.log('N8N_OK', cred.name, `tools=${tools.length}`, out[0][0].json.registrar.name);
})().catch((err) => {
  console.error('N8N_FAIL', err.message);
  process.exit(1);
});
