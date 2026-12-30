const fs = require("node:fs");
const path = require("node:path");

const assets = path.join(__dirname, "assets");
const sourceFiles = ["core", "ui", "members", "money", "ops", "config", "events"];
const readSource = file => fs.readFileSync(path.join(__dirname, file), "utf8").replace(/\r/g, "");
const code = sourceFiles.map(name => readSource(name + ".js")).join("\n");
const art = {};

for (const file of fs.readdirSync(assets).sort()) {
  if (!file.endsWith(".webp") && file !== "logo.svg") continue;
  const type = file.endsWith(".svg") ? "svg+xml" : "webp";
  const contents = fs.readFileSync(path.join(assets, file)).toString("base64");
  art[path.parse(file).name] = "data:image/" + type + ";base64," + contents;
}

const fragments = {
  ART: JSON.stringify(art),
  STYLE: readSource("style.css"),
  SYMBOLS: fs.readFileSync(path.join(assets, "icons.html"), "utf8"),
  LOGO: art.logo.split(",")[1],
  CODE: code,
};
const html = readSource("index.html").replace(/\[\[(\w+)\]\]/g, (placeholder, name) => {
  if (!Object.hasOwn(fragments, name)) throw new Error("Unknown placeholder " + placeholder);
  return fragments[name];
});
const script = html.match(/<script>([\s\S]*)<\/script>/);
if (!script) throw new Error("Missing application script");
new Function(script[1]);
const output = path.resolve(__dirname, "..", "星悦会员管理系统.html");
fs.writeFileSync(output, html, "utf8");
console.log(output);
