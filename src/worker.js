import { NotesDO } from './notes_do.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname.startsWith('/api/notes/')) {
      const id = env.NOTES_DO.idFromName('global-notes'); // for demo: single shared DO
      const stub = env.NOTES_DO.get(id);
      const subPath = pathname.replace('/api/notes', '');
      const forwardUrl = `https://do${subPath}`;
      const forwarded = new Request(forwardUrl, request);
      return await stub.fetch(forwarded);
    }

    if (pathname === '/api/ai/summarize' && request.method === 'POST') {
      const body = await request.json();
      const text = body.text || '';
      const prompt = `You are a concise note summarizer. Create a short clear summary and 3 bullet action items from the following note. Note: keep it under 80 words.\n\nNote:\n${text}`;

      try {
        const model = "llama-3.3-70b-instruct-fp8-fast"; // adjust if necessary
        const aiResponse = await env.AI.generate({
          model,
          messages: [{ role: "user", content: prompt }],
          max_tokens: 256,
          temperature: 0.2
        });

        const generated = aiResponse?.output?.[0]?.response ?? aiResponse?.response ?? JSON.stringify(aiResponse);
        return new Response(JSON.stringify({ summary: generated }), { headers: { 'Content-Type': 'application/json' } });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message || e.toString() }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }

    // If you deploy static assets via Wrangler/Pages, it can serve the front-end.
    return new Response('Not found', { status: 404 });
  }
};
