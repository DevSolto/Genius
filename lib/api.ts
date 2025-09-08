export function joinApi(base: string | undefined, path: string) {
  const b = (base || "").replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${b}${p}`;
}

export function getApiBase() {
  return process.env.NEXT_PUBLIC_API_BASE_URL || "";
}

