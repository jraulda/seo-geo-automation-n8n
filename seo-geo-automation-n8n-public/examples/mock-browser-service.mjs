import http from 'node:http';
import crypto from 'node:crypto';

const jobs = new Map();
const port = 3210;

function respond(res, status, object) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(object));
}

http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/jobs') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    let input;
    try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
    catch { return respond(res, 400, { error: 'Invalid JSON' }); }
    const jobId = crypto.randomUUID();
    jobs.set(jobId, {
      state: 'done',
      result: {
        ...input,
        status: 'needs_review',
        observed_at: new Date().toISOString(),
        answer_text: `SYNTHETIC DEMO RESPONSE for ${input.prompt_id || 'a prompt'}. This is not a real browser result.`,
        cited_urls: '',
        evidence_url: 'https://example.com/demo-evidence',
        brand_mentioned: false,
      },
    });
    return respond(res, 200, { job_id: jobId });
  }
  const match = /^\/jobs\/([0-9a-f-]+)$/.exec(req.url || '');
  if (req.method === 'GET' && match) {
    return jobs.has(match[1])
      ? respond(res, 200, jobs.get(match[1]))
      : respond(res, 404, { state: 'error', error: 'Unknown job' });
  }
  respond(res, 404, { error: 'Not found' });
}).listen(port, '127.0.0.1', () => {
  process.stdout.write(`Synthetic demo browser service listening on 127.0.0.1:${port}\n`);
});
