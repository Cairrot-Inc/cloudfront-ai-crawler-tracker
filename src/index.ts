import type { CloudFrontEvent, CloudFrontRequest } from "./types";
import { detect, buildUrl } from "./detect";
import { report } from "./report";

export async function handler(
  event: CloudFrontEvent,
): Promise<CloudFrontRequest> {
  const request = event.Records[0].cf.request;

  const ua = request.headers["user-agent"]?.[0]?.value ?? "";
  const url = buildUrl(request.headers, request.uri, request.querystring);

  const match = detect(url, ua, request.headers);

  if (match) {
    await report(match, url);
  }

  return request;
}
