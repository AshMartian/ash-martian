import * as aws from '@pulumi/aws';
import * as pulumi from '@pulumi/pulumi';

import { api, apiStage } from './api';
import { assetsBucket, siteBucket } from './buckets';
import { tags } from './config';

const originAccessControl = new aws.cloudfront.OriginAccessControl('site', {
  name: pulumi.interpolate`ashmartian-${pulumi.getStack()}`,
  originAccessControlOriginType: 's3',
  signingBehavior: 'always',
  signingProtocol: 'sigv4',
  description: 'Read private ashmartian buckets',
});

// Managed cache policies: CachingOptimized and CachingDisabled.
const cachingOptimized = '658327ea-f89d-4fab-a63d-7e88639e58f6';
const cachingDisabled = '4135ea2d-6df8-44a3-9df3-4b5a84be39ad';
const allViewerExceptHost = 'b689b0a8-53d0-40ab-baf2-68738e2966ac';

const apiDomain = api.apiEndpoint.apply((endpoint) => endpoint.replace(/^https?:\/\//, ''));

export const distribution = new aws.cloudfront.Distribution(
  'site',
  {
    enabled: true,
    comment: 'ashmartian.com',
    priceClass: 'PriceClass_100',
    httpVersion: 'http2',
    isIpv6Enabled: true,
    defaultRootObject: 'index.html',
    tags,
    origins: [
      {
        originId: 'site',
        domainName: siteBucket.bucketRegionalDomainName,
        originAccessControlId: originAccessControl.id,
      },
      {
        originId: 'assets',
        domainName: assetsBucket.bucketRegionalDomainName,
        originAccessControlId: originAccessControl.id,
      },
      {
        originId: 'api',
        domainName: apiDomain,
        customOriginConfig: {
          httpPort: 80,
          httpsPort: 443,
          originProtocolPolicy: 'https-only',
          originSslProtocols: ['TLSv1.2'],
        },
      },
    ],
    defaultCacheBehavior: {
      targetOriginId: 'site',
      viewerProtocolPolicy: 'redirect-to-https',
      allowedMethods: ['GET', 'HEAD', 'OPTIONS'],
      cachedMethods: ['GET', 'HEAD'],
      cachePolicyId: cachingOptimized,
      compress: true,
    },
    orderedCacheBehaviors: [
      {
        pathPattern: '/api/*',
        targetOriginId: 'api',
        viewerProtocolPolicy: 'redirect-to-https',
        allowedMethods: ['GET', 'HEAD', 'OPTIONS', 'PUT', 'POST', 'PATCH', 'DELETE'],
        cachedMethods: ['GET', 'HEAD'],
        cachePolicyId: cachingDisabled,
        originRequestPolicyId: allViewerExceptHost,
      },
      {
        pathPattern: '/media/*',
        targetOriginId: 'assets',
        viewerProtocolPolicy: 'redirect-to-https',
        allowedMethods: ['GET', 'HEAD', 'OPTIONS'],
        cachedMethods: ['GET', 'HEAD'],
        cachePolicyId: cachingOptimized,
        compress: true,
      },
    ],
    restrictions: { geoRestriction: { restrictionType: 'none' } },
    viewerCertificate: { cloudfrontDefaultCertificate: true },
    customErrorResponses: [
      { errorCode: 403, responseCode: 200, responsePagePath: '/index.html', errorCachingMinTtl: 0 },
      { errorCode: 404, responseCode: 200, responsePagePath: '/index.html', errorCachingMinTtl: 0 },
    ],
  },
  { dependsOn: [apiStage] }
);

function cloudfrontReadPolicy(bucket: aws.s3.BucketV2) {
  return pulumi.all([bucket.arn, distribution.arn]).apply(([bucketArn, distributionArn]) =>
    JSON.stringify({
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'AllowCloudFrontRead',
          Effect: 'Allow',
          Principal: { Service: 'cloudfront.amazonaws.com' },
          Action: 's3:GetObject',
          Resource: `${bucketArn}/*`,
          Condition: { StringEquals: { 'AWS:SourceArn': distributionArn } },
        },
      ],
    })
  );
}

new aws.s3.BucketPolicy('site', {
  bucket: siteBucket.id,
  policy: cloudfrontReadPolicy(siteBucket),
});

new aws.s3.BucketPolicy('assets', {
  bucket: assetsBucket.id,
  policy: cloudfrontReadPolicy(assetsBucket),
});
