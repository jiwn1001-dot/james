export async function GET() {
  const url = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
  if (!url) return new Response(JSON.stringify({ error: 'URL not found' }), { status: 404 });

  try {
    const res = await fetch(url);
    const text = await res.text();
    try {
      const data = JSON.parse(text);
      return new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON from Apps Script: ' + text.slice(0, 100) }), { status: 500 });
    }
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}

export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
  if (!url) return new Response(JSON.stringify({ error: 'URL not found' }), { status: 404 });

  try {
    const body = await req.json();
    const res = await fetch(url, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    const text = await res.text();
    try {
      const data = JSON.parse(text);
      return new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON from Apps Script: ' + text.slice(0, 100) }), { status: 500 });
    }
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
