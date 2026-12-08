import * as aws from '@pulumi/aws';

import { tags } from './config';

// Site and asset objects stay private. CloudFront reads them with Origin Access
// Control. S3 website hosting is intentionally not configured.
function privateBucket(name: string): aws.s3.BucketV2 {
  const bucket = new aws.s3.BucketV2(name, { tags });

  new aws.s3.BucketPublicAccessBlock(name, {
    bucket: bucket.id,
    blockPublicAcls: true,
    blockPublicPolicy: true,
    ignorePublicAcls: true,
    restrictPublicBuckets: true,
  });

  new aws.s3.BucketOwnershipControls(name, {
    bucket: bucket.id,
    rule: { objectOwnership: 'BucketOwnerEnforced' },
  });

  new aws.s3.BucketServerSideEncryptionConfigurationV2(name, {
    bucket: bucket.id,
    rules: [
      {
        applyServerSideEncryptionByDefault: { sseAlgorithm: 'AES256' },
      },
    ],
  });

  const versioning = new aws.s3.BucketVersioningV2(name, {
    bucket: bucket.id,
    versioningConfiguration: { status: 'Enabled' },
  });

  new aws.s3.BucketLifecycleConfigurationV2(
    name,
    {
      bucket: bucket.id,
      rules: [
        {
          id: 'expire-noncurrent-versions',
          status: 'Enabled',
          filter: { prefix: '' },
          noncurrentVersionExpiration: { noncurrentDays: 30 },
          abortIncompleteMultipartUpload: { daysAfterInitiation: 7 },
        },
      ],
    },
    { dependsOn: [versioning] }
  );

  return bucket;
}

export const siteBucket = privateBucket('site');
export const assetsBucket = privateBucket('assets');
