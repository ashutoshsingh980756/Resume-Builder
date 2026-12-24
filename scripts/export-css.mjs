import { readFile, writeFile } from "node:fs/promises";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";

const from = "src/styles/globals.css";
const output = await postcss([tailwind({ optimize: true })]).process(await readFile(from, "utf8"), { from });
await writeFile("resume-export.css", output.css);
