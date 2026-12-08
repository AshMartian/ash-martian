# Infrastructure

Pulumi (TypeScript) is the source of truth for ashmartian.com's AWS resources. This program creates:

- a private site bucket and a private assets bucket (Block Public Access, encryption, no S3 website hosting)
- a CloudFront distribution that reads those buckets with Origin Access Control
- two small Lambdas behind an HTTP API: `GET /api/health` and `POST /api/uploads`
- a GitHub Actions OIDC role whose ARN is the `githubActionsRoleArn` output. Only `main` can assume it. Pull requests are not trusted.

Presigned uploads are deployed as a route and refuse to mint URLs while `enablePresign` is false.

The Pulumi state backend is a separate private S3 bucket. Pass its name as config. This stack does not create that bucket, and the GitHub role is denied `s3:DeleteBucket` on it.

## Local preview

Do not run `pulumi up` until the state bucket exists and Ash wants resources created. Preview reads AWS and does not create resources. `pulumi stack select --create` only writes an empty stack record in the state bucket.

```bash
cd infra
npm ci
export AWS_REGION=us-east-1
export PULUMI_STATE_BUCKET=your-private-state-bucket
export PULUMI_CONFIG_PASSPHRASE=your-passphrase
export PULUMI_BACKEND_URL="s3://${PULUMI_STATE_BUCKET}?region=${AWS_REGION}&awssdk=v2"
pulumi login "$PULUMI_BACKEND_URL"
pulumi stack select prod --create
pulumi preview --stack prod \
  --config "ash-martian:stateBucket=${PULUMI_STATE_BUCKET}" \
  --config "aws:region=${AWS_REGION}"
```

Typecheck without credentials:

```bash
npm run infra:typecheck
```

If the account already has a GitHub OIDC provider, set `ash-martian:githubOidcProviderArn` to that ARN instead of creating a second one. Custom DNS for ashmartian.com is not in this stack.
