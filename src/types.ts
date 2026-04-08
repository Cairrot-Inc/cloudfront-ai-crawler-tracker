// --- Shared types (same as Cloudflare version) ---

export interface Crawler {
  slug: string;
  userAgents: string[];
  tokens: string[];
  utm?: string;
}

export interface DetectResult {
  slug: string;
  type: "ua" | "utm";
}

export interface LogEntry {
  url: string;
  timestamp: number;
  slug: string;
  type: "ua" | "utm";
}

export interface LogPayload {
  status: "success";
  data: {
    logs: LogEntry[];
  };
}

// --- CloudFront event types ---

export interface CloudFrontHeaders {
  [name: string]: Array<{ key: string; value: string }>;
}

export interface CloudFrontRequest {
  clientIp: string;
  headers: CloudFrontHeaders;
  method: string;
  querystring: string;
  uri: string;
}

export interface CloudFrontEvent {
  Records: Array<{
    cf: {
      config: {
        distributionDomainName: string;
        distributionId: string;
        eventType: string;
        requestId: string;
      };
      request: CloudFrontRequest;
    };
  }>;
}
