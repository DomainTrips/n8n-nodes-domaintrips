'use strict';

const { NodeApiError, NodeOperationError } = require('n8n-workflow');

const API = 'https://api.domaintrips.com/v1';
const TOOL = /^[a-z0-9-]{1,80}$/;

class DomainTrips {
  constructor() {
    this.description = {
      displayName: 'DomainTrips',
      name: 'domainTrips',
      icon: 'file:domaintrips.svg',
      group: ['transform'],
      version: 1,
      subtitle: '={{$parameter["tool"]}}',
      description: 'WHOIS, DNS, SSL, email, security and SEO checks for any domain, URL or IP',
      defaults: { name: 'DomainTrips' },
      inputs: ['main'],
      outputs: ['main'],
      usableAsTool: true,
      credentials: [{ name: 'domainTripsApi', required: true }],
      properties: [
        {
          displayName: 'Tool Name or ID',
          name: 'tool',
          type: 'options',
          typeOptions: { loadOptionsMethod: 'getTools' },
          default: '',
          required: true,
          description:
            'The check to run. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
        },
        {
          displayName: 'Input',
          name: 'input',
          type: 'json',
          default: '{\n  "domain": "github.com"\n}',
          required: true,
          description:
            'The tool input as JSON. Most tools take "domain", "url", "host" or "query". Every tool and its input are listed at https://domaintrips.com/docs.',
        },
        {
          displayName: 'Options',
          name: 'options',
          type: 'collection',
          placeholder: 'Add Option',
          default: {},
          options: [
            {
              displayName: 'Include Call Details',
              name: 'includeMeta',
              type: 'boolean',
              default: false,
              description: 'Whether to return the cache flag, credits and request ID along with the result',
            },
          ],
        },
      ],
    };

    this.methods = {
      loadOptions: {
        async getTools() {
          const res = await this.helpers.httpRequest({ method: 'GET', url: `${API}/market/catalog`, json: true });
          return (res.tools || [])
            .filter((t) => t.available !== false)
            .map((t) => ({ name: t.name, value: t.slug, description: t.description }))
            .sort((a, b) => a.name.localeCompare(b.name));
        },
      },
    };
  }

  async execute() {
    const items = this.getInputData();
    const out = [];

    for (let i = 0; i < items.length; i++) {
      try {
        const tool = String(this.getNodeParameter('tool', i) || '').trim();
        if (!TOOL.test(tool)) {
          throw new NodeOperationError(this.getNode(), `Unknown tool "${tool}".`, { itemIndex: i });
        }

        let input = this.getNodeParameter('input', i, '{}');
        if (typeof input === 'string') {
          try {
            input = JSON.parse(input || '{}');
          } catch {
            throw new NodeOperationError(this.getNode(), 'Input must be valid JSON.', { itemIndex: i });
          }
        }
        if (!input || typeof input !== 'object' || Array.isArray(input)) {
          throw new NodeOperationError(this.getNode(), 'Input must be a JSON object.', { itemIndex: i });
        }

        let res;
        try {
          res = await this.helpers.httpRequestWithAuthentication.call(this, 'domainTripsApi', {
            method: 'POST',
            url: `${API}/tools/${tool}`,
            body: input,
            json: true,
            timeout: 180000,
          });
        } catch (error) {
          throw new NodeApiError(this.getNode(), error, { itemIndex: i });
        }

        const includeMeta = this.getNodeParameter('options.includeMeta', i, false);
        const data = res && typeof res.data === 'object' && res.data !== null ? res.data : { result: res && res.data };
        const json = includeMeta
          ? { data, cached: Boolean(res.cached), credits: res.credits, request_id: res.request_id }
          : data;
        out.push({ json, pairedItem: { item: i } });
      } catch (error) {
        if (this.continueOnFail()) {
          out.push({ json: { error: error.message }, pairedItem: { item: i } });
          continue;
        }
        throw error;
      }
    }

    return [out];
  }
}

module.exports = { DomainTrips };
