import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const images = {};
for (const dir of ["scientists", "assets/hub"]) {
  for (const file of readdirSync("public/" + dir)) {
    const path = "/" + dir + "/" + file;
    images[path] =
      "data:image/jpeg;base64," + readFileSync("public" + path, "base64");
  }
}
const html = readFileSync("dist/index.html", "utf8");
const inline = (url) => readFileSync("dist/" + url, "utf8");
const bundle = html
  .replace(
    "</head>",
    () =>
      "<script>window.ASCEND_IMAGES=" +
      JSON.stringify(images) +
      "</script></head>",
  )
  .replace(
    /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/,
    (_, url) => "<style>" + inline(url) + "</style>",
  )
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, url) =>
      '<script type="module">' +
      inline(url).replaceAll("</script", "<\\/script") +
      "</script>",
  );
writeFileSync("Play Ascend.html", bundle);

writeFileSync("ASCEND.html", bundle);
