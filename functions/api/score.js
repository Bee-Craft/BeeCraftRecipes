
const MAX_CLICKS_PER_SECOND = 15;
const MAX_COUNT = 10_000_000;

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json" }
    });
}

export async function onRequestPost(context) {
    const { request, env } = context;

    if (!env.DB) {
        return json({ error: "База данных не подключена (нет D1-биндинга DB)" }, 500);
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return json({ error: "Некорректный запрос" }, 400);
    }

    const { name, token, count } = body;
    if (typeof name !== "string" || typeof token !== "string" || !Number.isFinite(count)) {
        return json({ error: "Некорректные данные" }, 400);
    }
    if (count < 0 || count > MAX_COUNT) {
        return json({ error: "Некорректное значение счётчика" }, 400);
    }

    const nameLower = name.trim().toLowerCase();

    const row = await env.DB
        .prepare("SELECT count, updated_at, token FROM players WHERE name_lower = ?")
        .bind(nameLower)
        .first();

    if (!row || row.token !== token) {
        return json({ error: "Неверный токен" }, 401);
    }

    const now = Date.now();
    const dtSeconds = Math.max(1, (now - row.updated_at) / 1000);
    const delta = count - row.count;

    if (delta > 0 && delta / dtSeconds > MAX_CLICKS_PER_SECOND) {
        return json({ error: "Слишком быстрый рост счётчика" }, 429);
    }

    const newCount = count === 0 ? 0 : Math.max(row.count, count);

    await env.DB
        .prepare("UPDATE players SET count = ?, updated_at = ? WHERE name_lower = ?")
        .bind(newCount, now, nameLower)
        .run();

    return json({ count: newCount });
}
