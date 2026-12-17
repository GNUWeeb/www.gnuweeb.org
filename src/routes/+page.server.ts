import { getOrgMembers } from "#lib";
import { fileURL, getRecentMessages, isTgs } from "#lib/chat.ts";
import type { PageServerLoad } from "./$types";

// Keep animated stickers playable in the static snapshot without cross-origin fetches.
export const load = (async () => {
  const [memberListData, recentMsgData] = await Promise.all([getOrgMembers(), getRecentMessages()]);

  await Promise.all(
    (recentMsgData ?? []).map(async ({ media }) => {
      if (!media || !isTgs(media)) return;
      const url = fileURL(media.url);
      if (!url) return;
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
        if (response.ok) {
          const bytes = new Uint8Array(await response.arrayBuffer());
          media.stickerData = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""));
        }
      } catch {
        // The browser can retry the original file.
      }
    })
  );

  return { memberListData, recentMsgData };
}) satisfies PageServerLoad;
