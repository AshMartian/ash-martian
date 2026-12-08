'use strict';

const crypto = require('crypto');

// Scaffold for one-time upload URLs. Disabled unless ENABLE_PRESIGN=true and
// UPLOAD_APPROVAL_TOKEN is set. The AWS SDK presigner is not bundled; even a
// fully approved call refuses to mint a URL until that package is added.
function json(statusCode, body) {
  return {
    statusCode,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
}

function header(event, name) {
  const headers = event.headers || {};
  const wanted = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === wanted) return headers[key];
  }
  return undefined;
}

function tokenMatches(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string' || expected.length === 0) {
    return false;
  }
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

exports.handler = async function presign(event) {
  if (process.env.ENABLE_PRESIGN !== 'true') {
    return json(501, {
      error: 'presign_disabled',
      message: 'Presigned uploads are scaffolded and disabled until Ash enables them.',
    });
  }

  const expected = process.env.UPLOAD_APPROVAL_TOKEN || '';
  if (!expected) {
    return json(501, {
      error: 'presign_auth_not_configured',
      message: 'Refusing to mint upload URLs until an approval token is configured.',
    });
  }

  if (!tokenMatches(header(event, 'x-upload-approval'), expected)) {
    return json(403, { error: 'upload_not_approved' });
  }

  return json(501, {
    error: 'presign_sdk_not_bundled',
    message:
      'Approval reached the scaffold, but @aws-sdk/s3-request-presigner is not bundled in this function.',
  });
};
