export async function handler(event) {
  const username = (event.queryStringParameters.username || "").replace(/^@/, "").trim();
  if (!username) {
    return { statusCode: 400, body: JSON.stringify({ error: "Thiếu username" }) };
  }

  try {
    const res = await fetch(`https://www.tikwm.com/api/user/info?unique_id=${encodeURIComponent(username)}`);
    const json = await res.json();

    if (json.code !== 0 || !json.data) {
      return { statusCode: 404, body: JSON.stringify({ error: "Không tìm thấy tài khoản" }) };
    }

    const user = json.data.user;
    const stats = json.data.stats;

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uniqueId: user.uniqueId,
        nickname: user.nickname,
        avatar: user.avatarThumb || user.avatarMedium,
        followerCount: stats.followerCount,
        verified: !!user.verified
      })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
