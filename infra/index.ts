import { api } from './api';
import { assetsBucket, siteBucket } from './buckets';
import { distribution } from './cdn';
import { deployRole } from './github';

export const siteBucketName = siteBucket.bucket;
export const assetsBucketName = assetsBucket.bucket;
export const distributionId = distribution.id;
export const distributionDomain = distribution.domainName;
export const apiEndpoint = api.apiEndpoint;
export const githubActionsRoleArn = deployRole.arn;
