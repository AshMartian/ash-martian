import * as pulumi from '@pulumi/pulumi';

const config = new pulumi.Config();

// Name of an existing private S3 bucket used only as the Pulumi state backend.
// This stack does not create the state bucket. Set it at preview/up time:
//   pulumi config set --secret stateBucket <existing-bucket>
// or pass --config ash-martian:stateBucket=...
export const stateBucketName = config.require('stateBucket');
export const githubRepo = config.get('githubRepo') ?? 'AshMartian/ash-martian';
export const enablePresign = config.getBoolean('enablePresign') ?? false;
export const githubOidcProviderArn = config.get('githubOidcProviderArn');
export const uploadApprovalToken = config.getSecret('uploadApprovalToken');

export const tags = {
  Project: 'ashmartian.com',
  ManagedBy: 'pulumi',
  Stack: pulumi.getStack(),
};

if (!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(stateBucketName)) {
  throw new Error(
    'Config stateBucket must be the name of an existing private S3 bucket. This stack does not create the state bucket.'
  );
}

if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(githubRepo)) {
  throw new Error('githubRepo must look like owner/name');
}
