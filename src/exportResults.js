const REDDIT_BASE = "https://www.reddit.com";

function itemUrl(item, type) {
    if (typeof item.permalink === "string" && item.permalink.startsWith("/")) {
        return `${REDDIT_BASE}${item.permalink}`;
    }
    if (type === "posts" && item.id) return `${REDDIT_BASE}/comments/${item.id}/`;
    if (type === "comments" && typeof item.link_id === "string" && item.id) {
        return `${REDDIT_BASE}/comments/${item.link_id.replace(/^t3_/, "")}/_/${item.id}/`;
    }
    return "";
}

export function formatExportItems(items = [], type = "posts") {
    return items.map((item) => {
        const utc = Number(item.created_utc) || 0;
        return {
            id: item.id || "",
            type: type === "comments" ? "comment" : "post",
            author: item.author || "",
            subreddit: item.subreddit || "",
            title: type === "posts" ? (item.title || "") : "",
            text: type === "posts" ? (item.selftext || "") : (item.body || ""),
            score: item.score ?? 0,
            over_18: type === "posts" ? Boolean(item.over_18) : false,
            created_utc: utc,
            created_at: utc ? new Date(utc * 1000).toISOString() : "",
            sources: Array.isArray(item._sources) ? item._sources.join(", ") : "",
            url: itemUrl(item, type),
        };
    });
}

function escapeCsvCell(value) {
    let str = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
    if (/[",\r\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
}

const CSV_COLUMNS = [
    "id", "type", "author", "subreddit", "title", "text",
    "score", "over_18", "created_utc", "created_at", "sources", "url",
];

export function toCsv(rows = []) {
    const header = CSV_COLUMNS.join(",");
    const lines = rows.map((row) => CSV_COLUMNS.map((col) => escapeCsvCell(row[col])).join(","));
    return [header, ...lines].join("\r\n");
}

export function toJson(rows = [], meta = {}) {
    return JSON.stringify({
        ...meta,
        exported_at: new Date().toISOString(),
        count: rows.length,
        results: rows,
    }, null, 2);
}

export function downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}
