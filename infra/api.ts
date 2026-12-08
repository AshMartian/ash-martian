import fs from 'fs';
import path from 'path';

import * as aws from '@pulumi/aws';
import * as pulumi from '@pulumi/pulumi';

import { assetsBucket } from './buckets';
import { enablePresign, tags, uploadApprovalToken } from './config';

function lambdaFile(name: string): string {
  const candidates = [
    path.join(process.cwd(), 'lambdas', name, 'index.js'),
    path.join(process.cwd(), 'infra', 'lambdas', name, 'index.js'),
  ];
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error(`Missing lambda source for ${name}. Looked in ${candidates.join(', ')}`);
  }
  return found;
}

const lambdaRole = new aws.iam.Role('api', {
  path: '/ashmartian/',
  assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({
    Service: 'lambda.amazonaws.com',
  }),
  tags,
});

new aws.iam.RolePolicyAttachment('api-logs', {
  role: lambdaRole.name,
  policyArn: aws.iam.ManagedPolicy.AWSLambdaBasicExecutionRole,
});

if (enablePresign) {
  new aws.iam.RolePolicy('presign-upload', {
    role: lambdaRole.name,
    policy: pulumi.jsonStringify({
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Action: ['s3:PutObject'],
          Resource: pulumi.interpolate`${assetsBucket.arn}/media/uploads/*`,
        },
      ],
    }),
  });
}

const variables: Record<string, pulumi.Input<string>> = {
  ENABLE_PRESIGN: enablePresign ? 'true' : 'false',
  ASSETS_BUCKET_NAME: assetsBucket.bucket,
};
if (uploadApprovalToken) {
  variables.UPLOAD_APPROVAL_TOKEN = uploadApprovalToken;
}

function lambda(name: string, timeout: number): aws.lambda.Function {
  const func = new aws.lambda.Function(name, {
    runtime: 'nodejs20.x',
    architectures: ['arm64'],
    handler: 'index.handler',
    role: lambdaRole.arn,
    memorySize: 128,
    timeout,
    code: new pulumi.asset.AssetArchive({
      'index.js': new pulumi.asset.FileAsset(lambdaFile(name)),
    }),
    environment: { variables },
    tags,
  });

  new aws.cloudwatch.LogGroup(`${name}-logs`, {
    name: pulumi.interpolate`/aws/lambda/${func.name}`,
    retentionInDays: 7,
    tags,
  });

  return func;
}

const healthLambda = lambda('health', 3);
const presignLambda = lambda('presign-upload', 5);

export const api = new aws.apigatewayv2.Api('api', {
  protocolType: 'HTTP',
  tags,
  corsConfiguration: {
    allowOrigins: ['*'],
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['content-type', 'authorization', 'x-upload-approval'],
  },
});

function route(name: string, routeKey: string, func: aws.lambda.Function) {
  const integration = new aws.apigatewayv2.Integration(name, {
    apiId: api.id,
    integrationType: 'AWS_PROXY',
    integrationUri: func.invokeArn,
    payloadFormatVersion: '2.0',
  });

  new aws.apigatewayv2.Route(name, {
    apiId: api.id,
    routeKey,
    target: pulumi.interpolate`integrations/${integration.id}`,
  });

  new aws.lambda.Permission(name, {
    action: 'lambda:InvokeFunction',
    function: func.name,
    principal: 'apigateway.amazonaws.com',
    sourceArn: pulumi.interpolate`${api.executionArn}/*/*`,
  });
}

route('health', 'GET /api/health', healthLambda);
route('presign-upload', 'POST /api/uploads', presignLambda);

export const apiStage = new aws.apigatewayv2.Stage('default', {
  apiId: api.id,
  name: '$default',
  autoDeploy: true,
  defaultRouteSettings: {
    throttlingBurstLimit: 5,
    throttlingRateLimit: 2,
  },
});
