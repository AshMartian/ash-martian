'use strict';

exports.handler = async function health() {
  return {
    statusCode: 200,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ok: true, service: 'ashmartian-api' }),
  };
};
