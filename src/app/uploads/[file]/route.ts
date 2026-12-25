import { readFile } from "fs/promises";
import { join } from "path";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

/**
 * Serves images uploaded from the admin panel. Next.js only serves files that
 * were in `public` when the server started, so later uploads need this route.
 */
export async function GET(
  _request: Request,
  props: { params: Promise<{ file: string }> }
) {
  const { file } = await props.params;
  const type = TYPES[file.match(/^[\w-]+\.(\w+)$/)?.[1].toLowerCase() ?? ""];
  if (!type) return new Response("Not found", { status: 404 });

  try {
    const data = await readFile(join(process.cwd(), "public", "uploads", file));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
