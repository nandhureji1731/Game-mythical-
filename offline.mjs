import { readFileSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync(file, "utf8");
const html = read("dist/index.html")
  .replace(
    /<script [^>]*src="([^"]+)"><\/script>/,
    (_, file) =>
      '<script type="module">' +
      read("dist/" + file).replace(/<\/script/gi, "<\\/script") +
      "</script>",
  )
  .replace(
    /<link rel="stylesheet" [^>]*href="([^"]+)">/,
    (_, file) => "<style>" + read("dist/" + file) + "</style>",
  );
const licenses =
  read("node_modules/phaser/LICENSE.md") +
  "\n\nEventEmitter3\n" +
  read("node_modules/eventemitter3/LICENSE");
writeFileSync("dist/Malabar.html", html + "\n<!--\n" + licenses + "\n-->");
writeFileSync("dist/THIRD_PARTY.txt", licenses);
