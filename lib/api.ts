export function joinApi(base: string | undefined, path: string) {
  const b = (base || "").replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${b}${p}`;
}

export function getApiBase() {
  const envBase = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (envBase && envBase.trim()) {
    return envBase;
  }

  return "/api/mock";
}

export function getBrowserAccessToken(): string | undefined {
  if (typeof document === "undefined") return undefined;

  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith("access_token="));

  if (!cookie) return undefined;

  const [, value] = cookie.split(/=(.*)/);

  if (typeof value !== "string") return undefined;

  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

