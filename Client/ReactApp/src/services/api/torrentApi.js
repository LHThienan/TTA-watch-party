import { httpGet } from "../HttpRequestService";


export async function getTorrentFiles(torrentUrl) {
    // encode URL thành base64
    const base64Url = window.btoa(torrentUrl);

   // controller nhận param tên là "base64TorrentUrl" (chữ T hoa)
   const parameters = [
     { name: "base64TorrentUrl", value: base64Url }
   ];

   // nếu HttpRequestService không tự thêm "api/", bạn nên viết full path
   return await httpGet(`torrent/files`, parameters);
}

export async function getTorrentHistory() {
   // tương tự, gọi đúng path
   return await httpGet(`torrent/history`);
}

export async function searchMovies(name, year) {
  return await httpGet("torrent/search/movies", [
    { name: "name", value: name },
    { name: "year", value: year }
  ]);
}

export async function searchSeries(name, season, episode) {
  return await httpGet("torrent/search/series", [
    { name: "name", value: name },
    { name: "season", value: season },
    { name: "episode", value: episode }
  ]);
}