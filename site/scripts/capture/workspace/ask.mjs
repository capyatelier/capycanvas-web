let body = process.argv.slice(2).join(' ');
if (!body) for await (const chunk of process.stdin) body += chunk;
const port = process.env.DEMO_PORT || 7790, seconds = Number(process.env.DEMO_ASK_SECONDS || 900);
const response = await fetch(`http://127.0.0.1:${port}/`, { method: 'POST', body, signal: AbortSignal.timeout(seconds * 1000) });
process.stdout.write(await response.text());
