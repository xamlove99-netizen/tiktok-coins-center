export async function handler(event) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-store",
  };

  const raw = (event?.queryStringParameters?.username || event?.queryStringParameters?.id || "").trim();
  const clean = raw.replace(/^@+/, "").replace(/\s+/g, "").toLowerCase();

  if (!clean) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ok: true, username: "", suggestions: [] }),
    };
  }

  const suggestions = Array.from(
    new Set([
      clean,
      `${clean}_official`,
      `${clean}.vn`,
      `${clean}_vip`,
      `real_${clean}`,
    ])
  );

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      ok: true,
      username: clean,
      nickname: clean,
      suggestions,
    }),
  };
}
