export async function handler(event) {
  const qs = event.queryStringParameters || {};
  const username = (qs.username || "").replace(/^@/, "").trim();
  const proxyAvatar = qs.proxy === "1" || qs.proxy === "true";

  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
  };

  if (!username) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: "Thiếu username" }),
    };
  }

  try {
    const res = await fetch(
      `https://www.tikwm.com/api/user/info?unique_id=${encodeURIComponent(username)}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
          Accept: "application/json, text/plain, */*",
          Referer: "https://www.tikwm.com/",
        },
      }
    );

    if (!res.ok) {
      return {
        statusCode: res.status,
        headers,
        body: JSON.stringify({ error: `Lỗi nguồn dữ liệu (${res.status})` }),
      };
    }

    const json = await res.json();

    if (json.code !== 0 || !json.data || !json.data.user) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: "Không tìm thấy tài khoản" }),
      };
    }

    const user = json.data.user;
    const stats = json.data.stats || {};

    const rawAvatar =
      user.avatarThumb ||
      user.avatarMedium ||
      user.avatarLarger ||
      user.avatar_url ||
      user.avatar ||
      "";

    let avatar = rawAvatar;

    if (proxyAvatar && rawAvatar) {
      try {
        const imgRes = await fetch(rawAvatar, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            Referer: "https://www.tiktok.com/",
          },
        });

        if (imgRes.ok) {
          const contentType = imgRes.headers.get("content-type") || "image/jpeg";
          const arrBuf = await imgRes.arrayBuffer();
          const base64 = Buffer.from(arrBuf).toString("base64");
          avatar = `data:${contentType};base64,${base64}`;
        }
      } catch {
        // Nếu proxy lỗi thì giữ nguyên link gốc để frontend tự fallback
        avatar = rawAvatar;
      }
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        uniqueId: user.uniqueId || username,
        nickname: user.nickname || username,
        avatar,
        followerCount: Number(stats.followerCount || 0),
        verified: Boolean(user.verified),
      }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err?.message || "Lỗi không xác định" }),
    };
  }
}
