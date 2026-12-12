import assert from "node:assert/strict";
import { test } from "node:test";
import { formatExportItems, toCsv, toJson } from "../src/exportResults.js";

test("formatExportItems preserves timestamps, source attribution, and Reddit URLs", () => {
    const rows = formatExportItems([
        {
            id: "abc123",
            author: "spez",
            subreddit: "announcements",
            title: "Hello",
            selftext: "Body text",
            score: 42,
            over_18: false,
            created_utc: 1700000000,
            permalink: "/r/announcements/comments/abc123/hello/",
            _sources: ["Arctic Shift", "PullPush"],
        },
    ], "posts");

    assert.equal(rows.length, 1);
    assert.equal(rows[0].created_utc, 1700000000);
    assert.equal(rows[0].created_at, "2023-11-14T22:13:20.000Z");
    assert.equal(rows[0].sources, "Arctic Shift, PullPush");
    assert.equal(rows[0].url, "https://www.reddit.com/r/announcements/comments/abc123/hello/");
});

test("toCsv escapes quotes, commas, and formula prefixes", () => {
    const rows = formatExportItems([
        {
            id: "c1",
            author: "user1",
            subreddit: "test",
            body: '=cmd|" /C calc", "quoted"',
            score: 1,
            created_utc: 100,
            link_id: "t3_p1",
            _sources: ["PullPush"],
        },
    ], "comments");

    const csv = toCsv(rows);
    const lines = csv.split("\r\n");
    assert.equal(lines.length, 2);
    assert.ok(lines[1].includes(`"'=cmd|"" /C calc"", ""quoted"""`));
    assert.ok(lines[1].includes("https://www.reddit.com/comments/p1/_/c1/"));
});

test("toJson includes export metadata and results", () => {
    const rows = formatExportItems([{ id: "p1", created_utc: 100, _sources: ["Arctic Shift"] }], "posts");
    const parsed = JSON.parse(toJson(rows, { username: "spez", tab: "posts", page: 1 }));
    assert.equal(parsed.username, "spez");
    assert.equal(parsed.count, 1);
    assert.equal(parsed.results[0].sources, "Arctic Shift");
});
