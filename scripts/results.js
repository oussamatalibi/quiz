import { get, list } from "@vercel/blob";

let cursor;
do {
  const page = await list({ prefix: "submissions/", cursor });
  for (const blob of page.blobs) {
    const result = await get(blob.pathname, { access: "private" });
    if (!result || result.statusCode !== 200) {
      throw new Error(`Could not read ${blob.pathname}.`);
    }
    console.log(await new Response(result.stream).text());
  }
  cursor = page.hasMore ? page.cursor : undefined;
} while (cursor);
