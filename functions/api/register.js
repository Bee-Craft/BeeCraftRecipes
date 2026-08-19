
function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json" }
    });
}

const NAME_RE = /^[a-zA-Zа-яёА-ЯЁ0-9_]+$/;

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

    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (name.length < 3 || name.length > 16) {
        return json({ error: "Ник должен быть от 3 до 16 символов" }, 400);
    }
    if (!NAME_RE.test(name)) {
        return json({ error: "Только буквы, цифры и подчёркивание" }, 400);
    }

    const nameLower = name.toLowerCase();

    const existing = await env.DB
        .prepare("SELECT 1 FROM players WHERE name_lower = ?")
        .bind(nameLower)
        .first();

    if (existing) {
        return json({ error: `Ник «${name}» уже занят` }, 409);
    }

    const token = crypto.randomUUID();
    const now = Date.now();

    try {
        await env.DB
            .prepare(
                "INSERT INTO players (name, name_lower, token, count, created_at, updated_at) VALUES (?, ?, ?, 0, ?, ?)"
            )
            .bind(name, nameLower, token, now, now)
            .run();
    } catch {

        return json({ error: `Ник «${name}» уже занят` }, 409);
    }

    return json({ name, token });
}
