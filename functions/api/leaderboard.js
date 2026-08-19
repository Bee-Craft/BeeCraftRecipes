
function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
}

export async function onRequestGet(context) {
    const { env } = context;

    if (!env.DB) {
        return json({ error: "База данных не подключена (нет D1-биндинга DB)" }, 500);
    }

    const { results } = await env.DB
        .prepare("SELECT name, count FROM players ORDER BY count DESC LIMIT 10")
        .all();

    return json({ players: results || [] });
}
