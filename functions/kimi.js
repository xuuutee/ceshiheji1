export async function onRequest({ request, env }) {
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: cors });
  }

  const key = env.KIMI_API_KEY;
  if (!key) {
    return new Response(JSON.stringify({ error: 'Key未配置', env_keys: Object.keys(env) }), { status: 500, headers: cors });
  }

  let body;
  try {
    body = await request.json();
  } catch(e) {
    return new Response(JSON.stringify({ error: 'JSON解析失败' }), { status: 400, headers: cors });
  }

  const { messages, model, temperature, max_tokens } = body;
  if (!messages || !messages.length) {
    return new Response(JSON.stringify({ error: 'messages为空' }), { status: 400, headers: cors });
  }

  const res = await fetch('https://api.moonshot.cn/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + key,
    },
    body: JSON.stringify({
      model: model || 'moonshot-v1-8k',
      temperature: temperature || 0.88,
      max_tokens: max_tokens || 600,
      messages,
    }),
  });

  const text = await res.text();
  return new Response(text, { status: res.status, headers: cors });
}
