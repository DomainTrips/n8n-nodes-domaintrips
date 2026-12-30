'use strict';

class DomainTripsApi {
  constructor() {
    this.name = 'domainTripsApi';
    this.displayName = 'DomainTrips API';
    this.documentationUrl = 'https://domaintrips.com/docs';
    this.properties = [
      {
        displayName: 'API Key',
        name: 'apiKey',
        type: 'string',
        typeOptions: { password: true },
        default: '',
        required: true,
        description: 'Create a free key at https://domaintrips.com/api-keys',
      },
    ];
    this.authenticate = {
      type: 'generic',
      properties: {
        headers: { 'X-API-Key': '={{$credentials.apiKey}}' },
      },
    };
    this.test = {
      request: {
        baseURL: 'https://api.domaintrips.com/v1',
        url: '/tools/punycode-converter',
        method: 'POST',
        body: { value: 'xn--mnchen-3ya.de' },
      },
    };
  }
}

module.exports = { DomainTripsApi };
