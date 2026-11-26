import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { getCliClient } from "sanity/cli";
const args = process.argv.slice(2).filter((a) => a !== "--");
const i = args.indexOf("--output");
if (i < 0 || !args[i + 1]) throw Error("output required");
const root = fs.realpathSync(
  path.join(os.homedir(), ".jarvis-lab/knowledge-pilot/night-shifts"),
);
const output = path.resolve(args[i + 1]);
const parent = fs.realpathSync(path.dirname(output));
if (
  path.dirname(parent) !== root ||
  !/^\d{4}-\d{2}-\d{2}$/.test(path.basename(parent)) ||
  path.basename(output) !== "inventory.json"
)
  throw Error("invalid inventory location");
const client = getCliClient({ apiVersion: "2025-08-15" }).withConfig({
  useCdn: false,
  perspective: "raw",
});
if (
  client.config().projectId !== "5e2ms6sb" ||
  client.config().dataset !== "production" ||
  !client.config().token
)
  throw Error("authenticated inventory unavailable");
const result = await client.fetch(
  '{"documents":*[_type=="knowledge"]{_id,title,"slug":slug.current,status,humanVerified},"categories":*[_type=="knowledgeCategory"&&!(_id in path("drafts.**"))]{title}}',
);
if (!Array.isArray(result.documents) || !Array.isArray(result.categories))
  throw Error("invalid response");
const tmp = output + ".tmp-" + process.pid;
fs.writeFileSync(tmp, JSON.stringify(result), { flag: "wx", mode: 0o600 });
fs.renameSync(tmp, output);
console.log(
  "SANITY inventory verified: " + result.documents.length + " documents",
);
