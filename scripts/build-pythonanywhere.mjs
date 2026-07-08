import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const outputRoot = path.join(root, ".output");
const publicRoot = path.join(outputRoot, "public");
const serverEntry = path.join(outputRoot, "server", "index.mjs");

const routes = ["/", "/planeador", "/sesiones"];

async function renderRoute(handler, route) {
  const request = new Request(`https://pythonanywhere.local${route}`, {
    headers: { accept: "text/html" },
  });
  const response = await handler.fetch(request, {}, { waitUntil() {} });

  if (!response.ok) {
    throw new Error(`No se pudo prerenderizar ${route}: HTTP ${response.status}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) {
    throw new Error(`La ruta ${route} no devolvio HTML: ${contentType}`);
  }

  return response.text();
}

function routeToFile(route) {
  if (route === "/") return path.join(publicRoot, "index.html");
  return path.join(publicRoot, route.slice(1), "index.html");
}

const serverModule = await import(pathToFileURL(serverEntry).href);
const handler = serverModule.default;

if (!handler?.fetch) {
  throw new Error("El build no genero un handler fetch compatible.");
}

for (const route of routes) {
  const html = await renderRoute(handler, route);
  const filePath = routeToFile(route);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, html);
  console.log(`Prerenderizado ${route} -> ${path.relative(root, filePath)}`);
}
