import * as aws from '@pulumi/aws';
import * as pulumi from '@pulumi/pulumi';

import { assetsBucket, siteBucket } from './buckets';
import { distribution } from './cdn';
import { githubOidcProviderArn, githubRepo, stateBucketName, tags } from './config';

const identity = aws.getCallerIdentityOutput();
const region = aws.config.region ?? 'us-east-1';

// Reuse an account-wide GitHub provider when one already exists (only one is
// allowed per URL). Otherwise create it. Thumbprints are the documented GitHub
// values; AWS still requires the field.
const oidcProvider = githubOidcProviderArn
  ? aws.iam.OpenIdConnectProvider.get('github-actions', githubOidcProviderArn)
  : new aws.iam.OpenIdConnectProvider('github-actions', {
      url: 'https://token.actions.githubusercontent.com',
      clientIdLists: ['sts.amazonaws.com'],
      thumbprintLists: [
        '6938fd4d98bab03faadb97b34396831e3780aea1',
        '1c58a3a8518e8759bf075b76b750d4f2df264fcd',
      ],
      tags,
    });

const stateBucketArn = `arn:aws:s3:::${stateBucketName}`;

// Only a push or manual run of main may assume this role. Pull request
// workflows run the branch's own TypeScript, so they must not receive it.
const mainSubject = `repo:${githubRepo}:ref:refs/heads/main`;

export const deployRole = new aws.iam.Role('github-actions-deploy', {
  path: '/ashmartian/',
  description: `GitHub Actions deploy role for ${githubRepo}, main only`,
  assumeRolePolicy: pulumi.jsonStringify({
    Version: '2012-10-17',
    Statement: [
      {
        Effect: 'Allow',
        Principal: { Federated: oidcProvider.arn },
        Action: 'sts:AssumeRoleWithWebIdentity',
        Condition: {
          StringEquals: {
            'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
            'token.actions.githubusercontent.com:sub': mainSubject,
          },
        },
      },
    ],
  }),
  tags,
});

const stackBucketArns = [siteBucket.arn, assetsBucket.arn];
const stackObjectArns = [
  pulumi.interpolate`${siteBucket.arn}/*`,
  pulumi.interpolate`${assetsBucket.arn}/*`,
];

new aws.iam.RolePolicy('github-actions-deploy', {
  role: deployRole.name,
  policy: pulumi.jsonStringify({
    Version: '2012-10-17',
    Statement: [
      {
        Sid: 'StateBackendObjects',
        Effect: 'Allow',
        Action: [
          's3:ListBucket',
          's3:GetBucketLocation',
          's3:GetBucketVersioning',
          's3:GetObject',
          's3:GetObjectVersion',
          's3:PutObject',
          's3:DeleteObject',
          's3:DeleteObjectVersion',
          's3:AbortMultipartUpload',
          's3:ListBucketMultipartUploads',
        ],
        Resource: [stateBucketArn, `${stateBucketArn}/*`],
      },
      {
        Sid: 'DenyStateBucketDelete',
        Effect: 'Deny',
        Action: ['s3:DeleteBucket', 's3:PutBucketPolicy', 's3:PutBucketAcl', 's3:PutBucketWebsite'],
        Resource: [stateBucketArn, `${stateBucketArn}/*`],
      },
      {
        Sid: 'CreateStackBuckets',
        Effect: 'Allow',
        Action: ['s3:CreateBucket', 's3:ListAllMyBuckets'],
        Resource: '*',
      },
      {
        Sid: 'ManageStackBuckets',
        Effect: 'Allow',
        Action: ['s3:*'],
        Resource: [...stackBucketArns, ...stackObjectArns],
      },
      {
        Sid: 'DenyWebsiteHosting',
        Effect: 'Deny',
        Action: ['s3:PutBucketWebsite'],
        Resource: stackBucketArns,
      },
      {
        Sid: 'CloudFront',
        Effect: 'Allow',
        Action: ['cloudfront:*'],
        Resource: '*',
      },
      {
        Sid: 'InvalidateThisDistribution',
        Effect: 'Allow',
        Action: ['cloudfront:CreateInvalidation', 'cloudfront:GetInvalidation'],
        Resource: distribution.arn,
      },
      {
        Sid: 'LambdaAndLogs',
        Effect: 'Allow',
        Action: [
          'lambda:*',
          'logs:CreateLogGroup',
          'logs:DeleteLogGroup',
          'logs:DescribeLogGroups',
          'logs:PutRetentionPolicy',
          'logs:DeleteRetentionPolicy',
          'logs:ListTagsForResource',
          'logs:TagResource',
          'logs:UntagResource',
        ],
        Resource: [
          pulumi.interpolate`arn:aws:lambda:${region}:${identity.accountId}:function:*`,
          pulumi.interpolate`arn:aws:logs:${region}:${identity.accountId}:log-group:*`,
        ],
      },
      {
        Sid: 'HttpApi',
        Effect: 'Allow',
        Action: ['apigateway:*'],
        Resource: '*',
      },
      {
        Sid: 'StackRoles',
        Effect: 'Allow',
        Action: [
          'iam:GetRole',
          'iam:CreateRole',
          'iam:DeleteRole',
          'iam:UpdateRole',
          'iam:UpdateAssumeRolePolicy',
          'iam:PutRolePolicy',
          'iam:GetRolePolicy',
          'iam:DeleteRolePolicy',
          'iam:AttachRolePolicy',
          'iam:DetachRolePolicy',
          'iam:ListRolePolicies',
          'iam:ListAttachedRolePolicies',
          'iam:ListInstanceProfilesForRole',
          'iam:TagRole',
          'iam:UntagRole',
        ],
        Resource: pulumi.interpolate`arn:aws:iam::${identity.accountId}:role/ashmartian/*`,
      },
      {
        Sid: 'PassRoleToLambda',
        Effect: 'Allow',
        Action: ['iam:PassRole'],
        Resource: pulumi.interpolate`arn:aws:iam::${identity.accountId}:role/ashmartian/*`,
        Condition: {
          StringEquals: { 'iam:PassedToService': 'lambda.amazonaws.com' },
        },
      },
      {
        Sid: 'GithubOidcProvider',
        Effect: 'Allow',
        Action: [
          'iam:CreateOpenIdConnectProvider',
          'iam:DeleteOpenIdConnectProvider',
          'iam:GetOpenIdConnectProvider',
          'iam:UpdateOpenIdConnectProviderThumbprint',
          'iam:AddClientIDToOpenIdConnectProvider',
          'iam:RemoveClientIDFromOpenIdConnectProvider',
          'iam:TagOpenIdConnectProvider',
          'iam:UntagOpenIdConnectProvider',
          'iam:ListOpenIdConnectProviders',
        ],
        Resource: '*',
      },
    ],
  }),
});
