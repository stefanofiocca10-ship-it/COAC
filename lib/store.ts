import fs from "fs";
import { seedContent } from "./seed";
import type { Content } from "./types";
import { contentFile, dataDir, uploadDir } from "./paths";
import { blobAccess, blobEnabled, contentPath, readJsonBlob, signedGetUrl, writeJsonBlob } from "./remote";

function writeAtomic(file: string, data: string) {
  fs.mkdirSync(dataDir, { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

function normalize(parsed: Content): Content {
  const content: Content = {
    ...structuredClone(seedContent),
    ...parsed,
    contacts: { ...seedContent.contacts, ...parsed.contacts },
    rules: parsed.rules ?? [],
    notices: parsed.notices ?? [],
    documents: parsed.documents ?? [],
    media: parsed.media ?? [],
    messages: parsed.messages ?? [],
  };
  for (const item of content.media) delete item.displayUrl;
  for (const item of content.documents) delete item.displayUrl;
  return content;
}

export async function readContent(): Promise<Content> {
  if (blobEnabled()) {
    const parsed = await readJsonBlob<Content>(contentPath);
    if (!parsed) {
      const initial = structuredClone(seedContent);
      await writeJsonBlob(contentPath, initial);
      return initial;
    }
    return normalize(parsed);
  }
  fs.mkdirSync(uploadDir, { recursive: true });
  if (!fs.existsSync(contentFile)) {
    const initial: Content = structuredClone(seedContent);
    writeAtomic(contentFile, JSON.stringify(initial, null, 2));
    return initial;
  }
  const parsed = JSON.parse(fs.readFileSync(contentFile, "utf8")) as Content;
  return normalize(parsed);
}

export async function presentContent(content: Content): Promise<Content> {
  if (!blobEnabled() || blobAccess() === "public") {
    if (!blobEnabled()) return content;
    const copy = structuredClone(content);
    for (const item of copy.media) item.displayUrl = item.remoteUrl;
    for (const item of copy.documents) item.displayUrl = item.remoteUrl;
    return copy;
  }
  const copy = structuredClone(content);
  await Promise.all(
    copy.media.map(async (item) => {
      if (item.remotePath) item.displayUrl = await signedGetUrl(item.remotePath);
    }),
  );
  await Promise.all(
    copy.documents.map(async (item) => {
      if (item.remotePath) item.displayUrl = await signedGetUrl(item.remotePath);
    }),
  );
  return copy;
}

let queue: Promise<void> = Promise.resolve();

export function updateContent(mutate: (content: Content) => void) {
  const job = queue.then(async () => {
    const content = await readContent();
    mutate(content);
    for (const item of content.media) delete item.displayUrl;
    for (const item of content.documents) delete item.displayUrl;
    if (blobEnabled()) {
      await writeJsonBlob(contentPath, content);
      return;
    }
    writeAtomic(contentFile, JSON.stringify(content, null, 2));
  });
  queue = job.then(
    () => undefined,
    () => undefined,
  );
  return job;
}
