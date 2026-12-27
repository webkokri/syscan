/** Calls the CMS server. The custom header is required by the server for anything that changes data. */
export async function api(url, { method = "GET", body, raw } = {}) {
  const res = await fetch(`/api${url}`, {
    method,
    headers: { "x-studio": "1", ...(body ? { "Content-Type": "application/json" } : {}), ...(raw ? { "Content-Type": "application/octet-stream" } : {}) },
    body: raw ?? (body ? JSON.stringify(body) : undefined),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.message ?? "The CMS server is not running. Start it with: npm run server");
  return data;
}

export const uploadFile = (file) => api(`/admin/media?name=${encodeURIComponent(file.name)}`, { method: "POST", raw: file });
