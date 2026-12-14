/** The 11-character video id from any usual YouTube link (watch, youtu.be, shorts, live, embed), or undefined. */
export const youtubeId = (url: unknown) =>
  String(url ?? "").trim().match(/^https:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})(?![\w-])/)?.[1];
