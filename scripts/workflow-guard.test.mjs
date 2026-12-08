import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('pull requests do not apply infrastructure', () => {
  const text = fs.readFileSync(path.join(root, '.github', 'workflows', 'deploy.yml'), 'utf8');
  const previewStart = text.indexOf('\n  preview:');
  const deployStart = text.indexOf('\n  deploy:');
  assert.ok(previewStart > 0, 'preview job');
  assert.ok(deployStart > previewStart, 'deploy job follows preview');
  const previewJob = text.slice(previewStart, deployStart);
  const deployJob = text.slice(deployStart);
  assert.equal(previewJob.includes('pulumi up'), false);
  assert.equal(previewJob.includes('pulumi preview'), false);
  assert.equal(previewJob.includes('pulumi destroy'), false);
  assert.equal(previewJob.includes('secrets.AWS_ROLE_ARN'), false);
  assert.equal(previewJob.includes('secrets.AWS_ACCESS_KEY_ID'), false);
  assert.equal(previewJob.includes('secrets.AWS_SECRET_ACCESS_KEY'), false);
  assert.equal(previewJob.includes('secrets.PULUMI_STATE_BUCKET'), false);
  assert.match(previewJob, /id-token: none/);
  assert.equal(deployJob.includes('pulumi up'), true);
  assert.equal(deployJob.includes('pulumi destroy'), false);
  assert.match(deployJob, /refs\/heads\/main/);
  assert.match(deployJob, /secrets\.AWS_REGION/);
  assert.match(deployJob, /secrets\.AWS_ROLE_ARN/);
  assert.match(deployJob, /secrets\.AWS_ACCESS_KEY_ID/);
  assert.match(deployJob, /secrets\.AWS_SECRET_ACCESS_KEY/);
  assert.match(deployJob, /secrets\.PULUMI_STATE_BUCKET/);
  assert.match(deployJob, /secrets\.PULUMI_CONFIG_PASSPHRASE/);
});

test('the Pulumi program does not create the state bucket or a website endpoint', () => {
  const infraDir = path.join(root, 'infra');
  const sources = fs
    .readdirSync(infraDir)
    .filter((name) => name.endsWith('.ts'))
    .map((name) => fs.readFileSync(path.join(infraDir, name), 'utf8'))
    .join('\n');
  assert.equal((sources.match(/new aws\.s3\.BucketV2/g) ?? []).length, 1);
  assert.match(sources, /privateBucket\('site'\)/);
  assert.match(sources, /privateBucket\('assets'\)/);
  assert.equal(sources.includes('new aws.s3.Bucket('), false);
  assert.equal(sources.includes('BucketWebsiteConfiguration'), false);
  assert.match(sources, /s3:PutBucketWebsite/);
  assert.match(sources, /blockPublicAcls: true/);
  assert.match(sources, /OriginAccessControl/);
  assert.match(sources, /does not create the state bucket/i);
  assert.match(sources, /ref:refs\/heads\/main/);
  assert.equal(sources.includes(':pull_request'), false);
  const prod = fs.readFileSync(path.join(infraDir, 'Pulumi.prod.yaml'), 'utf8');
  assert.match(prod, /enablePresign: false/);
  assert.equal(prod.includes('stateBucket:'), false);
});
