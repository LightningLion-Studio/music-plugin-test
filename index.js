// 免版权测试音乐插件，用于验证腕上音乐插件安装、浏览、搜索、歌单、歌词与流媒体播放功能。

const AUDIO_BASE = "https://music.naily.cc/test-audio";

const artist = {
  id: "artist-test-ensemble",
  name: "测试乐团",
  imageUrl: `${AUDIO_BASE}/cover-1.png`,
};

const album = {
  id: "album-watch-test",
  name: "腕上测试集",
  artists: [artist],
  released: "2026-12-08",
  imageUrl: `${AUDIO_BASE}/cover-1.png`,
};

const tracks = [
  {
    id: "test-track-1",
    name: "晨风测试曲",
    artists: [artist],
    album: { ...album, id: "album-watch-test-1", name: "腕上测试集 · 晨风", imageUrl: `${AUDIO_BASE}/cover-1.png` },
    duration: 45000,
    imageUrl: `${AUDIO_BASE}/cover-1.png`,
    streamUrl: `${AUDIO_BASE}/morning-breeze.mp3`,
    keywords: "morning breeze 晨风 测试 1",
  },
  {
    id: "test-track-2",
    name: "城市律动",
    artists: [artist],
    album: { ...album, id: "album-watch-test-2", name: "腕上测试集 · 律动", imageUrl: `${AUDIO_BASE}/cover-2.png` },
    duration: 45000,
    imageUrl: `${AUDIO_BASE}/cover-2.png`,
    streamUrl: `${AUDIO_BASE}/city-pulse.mp3`,
    keywords: "city pulse 城市 律动 测试 2",
  },
  {
    id: "test-track-3",
    name: "星光漫步",
    artists: [artist],
    album: { ...album, id: "album-watch-test-3", name: "腕上测试集 · 星光", imageUrl: `${AUDIO_BASE}/cover-3.png` },
    duration: 45000,
    imageUrl: `${AUDIO_BASE}/cover-3.png`,
    streamUrl: `${AUDIO_BASE}/starlight-walk.mp3`,
    keywords: "starlight walk 星光 漫步 测试 3",
  },
];

const station = {
  id: "station-test-radio",
  name: "循环测试电台",
  description: "连续播放免版权测试曲目。",
  imageUrl: `${AUDIO_BASE}/cover-3.png`,
};

const load = (key, fallback) => host.storage.get(key) ?? fallback;
const save = (key, value) => host.storage.set(key, value);

function publicTrack(track) {
  return {
    id: track.id,
    name: track.name,
    artists: track.artists,
    album: track.album,
    duration: track.duration,
    imageUrl: track.imageUrl,
  };
}

const publicTracks = tracks.map(publicTrack);
const byId = (id) => tracks.find((item) => item.id === id);

function playlistsNow() {
  return load("playlists", [
    {
      id: "playlist-featured",
      name: "免版权测试精选",
      description: "包含全部 3 首静态托管测试曲目。",
      imageUrl: `${AUDIO_BASE}/cover-1.png`,
      mine: true,
      trackIds: tracks.map((item) => item.id),
    },
    {
      id: "playlist-night",
      name: "夜间漫步测试",
      description: "轻快与夜间氛围测试歌单。",
      imageUrl: `${AUDIO_BASE}/cover-3.png`,
      mine: false,
      trackIds: ["test-track-2", "test-track-3"],
    },
  ]);
}

function withTracks(item) {
  const list = item.trackIds.map((id) => byId(id)).filter(Boolean).map(publicTrack);
  return {
    id: item.id,
    name: item.name,
    description: item.description || "",
    imageUrl: item.imageUrl || `${AUDIO_BASE}/cover-1.png`,
    mine: Boolean(item.mine),
    trackCount: list.length,
    tracks: list,
  };
}

function changePlaylist(id, mutate) {
  const all = playlistsNow();
  const target = all.find((item) => item.id === id);
  if (!target) throw fail("unavailable", "歌单不存在");
  mutate(target);
  save("playlists", all);
}

function toggled(key, id, on) {
  const set = new Set(load(key, []));
  if (on) set.add(id);
  else set.delete(id);
  save(key, [...set]);
}

function fail(code, message) {
  const error = new Error(message || code);
  error.code = code;
  return error;
}

const t = host.t;

export function signIn() {
  const profile = { id: "test-listener", name: "测试听众" };
  save("account", profile);
  return profile;
}

export function signOut() {
  host.storage.remove("account");
}

export function account() {
  return load("account", null);
}

export function setSetting({ key, value }) {
  save(`setting:${key}`, value);
}

export function home() {
  const allPlaylists = playlistsNow().map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description || "",
    imageUrl: item.imageUrl || `${AUDIO_BASE}/cover-1.png`,
    mine: Boolean(item.mine),
    trackCount: item.trackIds.length,
  }));
  return {
    title: host.setting("greeting") || t("欢迎试听"),
    sections: [
      { title: t("推荐测试曲目"), tracks: publicTracks, morePage: "discover" },
      { title: t("推荐歌单"), playlists: allPlaylists },
      { title: t("精选专辑"), albums: [album] },
      { title: t("随心电台"), stations: [station] },
      {
        title: t("探索更多"),
        links: [{ title: t("精选发现"), subtitle: t("浏览全部免版权测试曲目"), page: "discover" }],
      },
    ],
  };
}

export function browse({ page }) {
  if (page !== "discover") throw fail("unavailable", "页面不存在");
  return {
    title: t("精选发现"),
    subtitle: t("浏览全部免版权测试曲目"),
    sections: [
      { title: t("音乐人"), artists: [artist] },
      { title: t("全部曲目"), tracks: publicTracks },
    ],
  };
}

export function search({ query, kind, offset }) {
  const q = String(query || "").trim().toLowerCase();
  const matchedTracks = tracks
    .filter((item) =>
      q.length === 0
      || item.name.toLowerCase().includes(q)
      || item.keywords.toLowerCase().includes(q)
      || artist.name.toLowerCase().includes(q)
      || album.name.toLowerCase().includes(q),
    )
    .map(publicTrack);
  const matchedPlaylists = playlistsNow()
    .filter((item) => q.length === 0 || item.name.toLowerCase().includes(q))
    .map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description || "",
      imageUrl: item.imageUrl || `${AUDIO_BASE}/cover-1.png`,
      mine: Boolean(item.mine),
      trackCount: item.trackIds.length,
    }));
  const found = {
    tracks: matchedTracks,
    albums: q.length === 0 || album.name.toLowerCase().includes(q) ? [album] : [],
    artists: q.length === 0 || artist.name.toLowerCase().includes(q) ? [artist] : [],
    playlists: matchedPlaylists,
    shows: [],
  };
  return { [kind]: offset > 0 ? [] : (found[kind] || []), more: false };
}

export function suggest({ query }) {
  const q = String(query || "").trim().toLowerCase();
  return tracks
    .map((item) => item.name)
    .filter((name) => q.length === 0 || name.toLowerCase().includes(q));
}

export function recent() {
  return publicTracks.slice(0, 2);
}

export function played() {}

export function liked() {
  const ids = load("liked", []);
  return {
    tracks: ids.map((id) => byId(id)).filter(Boolean).map(publicTrack),
    more: false,
  };
}

export function isLiked({ ids }) {
  const set = new Set(load("liked", []));
  return Object.fromEntries(ids.map((id) => [id, set.has(id)]));
}

export function like({ id, on }) {
  toggled("liked", id, on);
}

export function albumDetail() {
  return {
    album: { ...album, saved: load("albums", []).includes(album.id) },
    tracks: publicTracks,
  };
}

export function artistDetail() {
  return {
    artist: { ...artist, following: load("following", []).includes(artist.id) },
    tracks: publicTracks,
    albums: [album],
  };
}

export { albumDetail as album, artistDetail as artist };

export function saveAlbum({ id, on }) {
  toggled("albums", id, on);
}

export function savedAlbums() {
  return { albums: load("albums", []).length ? [album] : [], more: false };
}

export function followArtist({ id, on }) {
  toggled("following", id, on);
}

export function playlists() {
  return playlistsNow().map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description || "",
    imageUrl: item.imageUrl || `${AUDIO_BASE}/cover-1.png`,
    mine: Boolean(item.mine),
    trackCount: item.trackIds.length,
  }));
}

export function playlist({ id }) {
  const item = playlistsNow().find((entry) => entry.id === id);
  if (!item) throw fail("unavailable", "歌单不存在");
  return withTracks(item);
}

export function playlistPage({ id, offset = 0, limit = 5 }) {
  const full = playlist({ id });
  const start = Math.max(0, Number(offset) || 0);
  const size = Math.max(1, Number(limit) || 5);
  const slice = full.tracks.slice(start, start + size);
  return {
    ...full,
    tracks: slice,
    more: start + slice.length < full.tracks.length,
  };
}

export function createPlaylist({ name }) {
  const all = playlistsNow();
  const created = {
    id: `playlist-${Date.now()}`,
    name,
    description: "",
    imageUrl: `${AUDIO_BASE}/cover-2.png`,
    mine: true,
    trackIds: [],
  };
  save("playlists", [...all, created]);
  return withTracks(created);
}

export function renamePlaylist({ id, name }) {
  changePlaylist(id, (item) => { item.name = name; });
}

export function deletePlaylist({ id }) {
  save("playlists", playlistsNow().filter((item) => item.id !== id));
}

export function addToPlaylist({ id, trackIds }) {
  changePlaylist(id, (item) => { item.trackIds.push(...trackIds); });
}

export function removeFromPlaylist({ id, trackIds }) {
  changePlaylist(id, (item) => {
    item.trackIds = item.trackIds.filter((tid) => !trackIds.includes(tid));
  });
}

export function movePlaylistTrack({ id, from, to }) {
  changePlaylist(id, (item) => {
    item.trackIds.splice(to, 0, item.trackIds.splice(from, 1)[0]);
  });
}

export function savePlaylist({ id, on }) {
  toggled("savedPlaylists", id, on);
}

export function stations() {
  return [station];
}

export function stationNext() {
  return publicTracks;
}

export function comments({ offset }) {
  return {
    comments: offset > 0
      ? []
      : [
          {
            id: "comment-1",
            author: "测试听众",
            text: "免版权音频播放流畅，歌词同步正常。",
            time: 1767225600000,
            likes: 8,
          },
        ],
    total: 1,
    more: false,
  };
}

export function likeComment() {}

export function postComment({ text }) {
  return {
    id: `comment-${Date.now()}`,
    author: "测试听众",
    text,
    time: Date.now(),
  };
}

export function lyrics({ id }) {
  if (id === "test-track-1") {
    return {
      lrc: [
        "[00:01.00]清晨微风轻轻吹过表盘",
        "[00:08.00]这是一首免版权测试曲目",
        "[00:16.00]用于验证流媒体播放与进度拖动",
        "[00:26.00]支持封面加载、收藏与歌词滚动",
        "[00:36.00]感谢体验腕上音乐测试曲库",
      ].join("\n"),
    };
  }
  if (id === "test-track-2") {
    return {
      lrc: [
        "[00:01.00]城市节奏在手腕间跳动",
        "[00:10.00]免版权合成律动持续播放",
        "[00:20.00]歌单切歌与后台保活测试中",
        "[00:32.00]每一段旋律都清晰稳定",
      ].join("\n"),
    };
  }
  return {
    lrc: [
      "[00:01.00]夜色微凉 星光漫步",
      "[00:10.00]第三首免版权测试曲目",
      "[00:20.00]验证电台连播与搜索播放能力",
      "[00:34.00]祝你聆听愉快",
    ].join("\n"),
  };
}

export function stream({ id, quality }) {
  const track = byId(id);
  if (!track) throw fail("unavailable", "曲目不存在");
  return {
    url: track.streamUrl,
    type: "mp3",
    quality: quality || "standard",
  };
}
