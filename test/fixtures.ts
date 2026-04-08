import type { CloudFrontEvent, CloudFrontHeaders } from "../src/types";

export function makeEvent(overrides: {
  uri?: string;
  querystring?: string;
  userAgent?: string;
  headers?: CloudFrontHeaders;
  host?: string;
}): CloudFrontEvent {
  const {
    uri = "/",
    querystring = "",
    userAgent = "Mozilla/5.0 (regular browser)",
    headers = {},
    host = "example.com",
  } = overrides;

  const mergedHeaders: CloudFrontHeaders = {
    host: [{ key: "Host", value: host }],
    "user-agent": [{ key: "User-Agent", value: userAgent }],
    ...headers,
  };

  return {
    Records: [
      {
        cf: {
          config: {
            distributionDomainName: "d111111abcdef8.cloudfront.net",
            distributionId: "EDFDVBD6EXAMPLE",
            eventType: "viewer-request",
            requestId: "test-request-id",
          },
          request: {
            clientIp: "203.0.113.178",
            headers: mergedHeaders,
            method: "GET",
            querystring,
            uri,
          },
        },
      },
    ],
  };
}
