# CloudFront AI Crawler Tracker

Open-source Lambda@Edge function that detects and tracks AI crawler and LLM bot traffic on AWS CloudFront distributions — with zero impact on your origin.

Built by [Cairrot](https://cairrot.com). See your AI crawler analytics on the [Cairrot dashboard](https://cairrot.com).

## How It Works

This Lambda@Edge function runs on every CloudFront viewer request. It inspects incoming traffic using three detection methods:

1. **User-Agent exact match** — full UA string compared against known AI crawler signatures
2. **Token substring match** — signature tokens searched in UA and HTTP headers
3. **UTM parameter match** — `utm_source` query parameter matched against known values

When a crawler is detected, the function POSTs a lightweight log entry to the Cairrot API (or your own endpoint). The request is **never modified** — it passes straight through to your origin or cache.

**Supported crawlers:** OpenAI (GPTBot, ChatGPT-User), Anthropic (ClaudeBot), Perplexity, Google (Gemini), Microsoft (BingBot/Copilot), Amazon, Meta, Apple, Mistral, Common Crawl, DuckDuckGo.

**Privacy:** No IP addresses, cookies, or personal data are collected. Only: URL, timestamp, crawler ID, and detection method.

## Quick Start (Cairrot Users)

1. Sign up at [cairrot.com](https://cairrot.com) and get your API key
2. Clone and deploy:
   ```bash
   git clone https://github.com/Cairrot-Inc/cloudfront-ai-crawler-tracker.git
   cd cloudfront-ai-crawler-tracker
   npm install
   API_TOKEN=your_api_key npm run build
   sam build
   sam deploy --guided --region us-east-1 --capabilities CAPABILITY_NAMED_IAM
   ```
3. Attach the Lambda version ARN (from the stack output) to your CloudFront distribution
4. View your AI crawler analytics at [cairrot.com](https://cairrot.com)

## Quick Start (Self-Hosted)

Set `POST_URL` to your own endpoint:

```bash
POST_URL=https://your-api.com/crawlers API_TOKEN=your_token npm run build
sam build
sam deploy --guided --region us-east-1 --capabilities CAPABILITY_NAMED_IAM
```

Your endpoint will receive POST requests with this payload:

```json
{
  "status": "success",
  "data": {
    "logs": [{
      "url": "https://yoursite.com/page",
      "timestamp": 1711000000,
      "slug": "openai",
      "type": "ua"
    }]
  }
}
```

## Prerequisites

- **Node.js 20+**
- **AWS SAM CLI** ([install guide](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html))
- **AWS account** with permissions for Lambda, IAM, and CloudFormation
- **Existing CloudFront distribution**

## Installation

```bash
git clone https://github.com/Cairrot-Inc/cloudfront-ai-crawler-tracker.git
cd cloudfront-ai-crawler-tracker
npm install
npm test          # Run tests
npm run build     # Build for deployment
sam build
sam deploy --guided --region us-east-1 --capabilities CAPABILITY_NAMED_IAM
```

> **Important:** Lambda@Edge must be deployed to **us-east-1**. AWS replicates it globally.

## Attaching to CloudFront

After deployment, the stack outputs a `FunctionVersion` ARN. Attach it to your CloudFront distribution's viewer-request behavior.

### Via AWS Console

1. Go to **CloudFront** → your distribution → **Behaviors** tab
2. Edit the default behavior (or the specific behavior you want to monitor)
3. Under **Function associations**, set **Viewer request** to **Lambda@Edge**
4. Paste the `FunctionVersion` ARN from the stack output
5. Save and wait for the distribution to deploy

### Via AWS CLI

```bash
# Get current config
aws cloudfront get-distribution-config --id YOUR_DIST_ID --output json > cf-config.json

# Edit cf-config.json: add LambdaFunctionAssociations to the cache behavior:
# "LambdaFunctionAssociations": {
#   "Quantity": 1,
#   "Items": [{
#     "LambdaFunctionARN": "arn:aws:lambda:us-east-1:ACCOUNT:function:NAME:VERSION",
#     "EventType": "viewer-request",
#     "IncludeBody": false
#   }]
# }

# Update (use ETag from the get command)
aws cloudfront update-distribution --id YOUR_DIST_ID \
  --distribution-config file://cf-config.json \
  --if-match ETAG_VALUE
```

## Configuration

| Parameter | Environment Variable | Default | Description |
|-----------|---------------------|---------|-------------|
| Endpoint | `POST_URL` | `https://api.cairrot.com/api/v1/ua/log` | Where to POST crawler detections |
| Auth Token | `API_TOKEN` | _(empty)_ | Bearer token for API authentication |

Set these as environment variables **before running `npm run build`** — they are baked into the bundle at build time (Lambda@Edge does not support runtime environment variables).

## Adding New Crawlers

Edit `src/crawlers.ts` and add a new entry:

```typescript
{
  slug: "new-crawler",
  userAgents: ["Full User-Agent string"],
  tokens: ["SignatureToken"],
  utm: "optional-utm-source",
}
```

Then run tests and redeploy:

```bash
npm test
npm run build
sam build && sam deploy --capabilities CAPABILITY_NAMED_IAM
```

## Cost Estimate

Lambda@Edge pricing (viewer-request):
- **Invocations:** $0.60 per million requests
- **Duration:** ~$0.01 per million requests (at 2ms avg)
- **Total:** ~$0.62 per million requests

AWS Free Tier includes 1M Lambda requests/month (first 12 months).

## Troubleshooting

**"Function must be in us-east-1"** — Lambda@Edge must be deployed to us-east-1. Use `--region us-east-1` with `sam deploy`.

**"Function version required"** — CloudFront requires a numbered version, not `$LATEST`. The SAM template handles this via `AutoPublishAlias`.

**"Access denied"** — Ensure the Lambda role trusts both `lambda.amazonaws.com` and `edgelambda.amazonaws.com`.

**Testing locally** — Run `npm test` to execute the full test suite. Tests mock `fetch` and use CloudFront event fixtures.

## Development

```bash
npm test            # Run tests
npm run test:watch  # Watch mode
npm run build       # Build bundle
```

## Related Projects

- [Cloudflare AI Crawler Tracker](https://github.com/Cairrot-Inc/cloudflare-ai-crawler-tracker) — Same functionality for Cloudflare Workers
## License

MIT — see [LICENSE](LICENSE) for details.
