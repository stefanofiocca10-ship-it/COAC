import { fileReady } from "./files";
import type { Content, MediaItem } from "./types";

export function publishedNotices(content: Content) {
  return content.notices
    .filter((notice) => notice.visible && notice.title && notice.body)
    .sort((a, b) => Number(b.important) - Number(a.important) || b.date.localeCompare(a.date));
}

export function readyMedia(content: Content, kind?: MediaItem["kind"]) {
  return content.media.filter((item) => {
    if (kind && item.kind !== kind) return false;
    return fileReady(item);
  });
}
