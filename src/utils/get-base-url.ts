export function getBaseUrl() {
  let url =
    process?.env?.NEXT_PUBLIC_BASE_URL ??
    process?.env?.NEXT_PUBLIC_VERCEL_BRANCH_URL
  url = url?.startsWith("http") ? url : `https://${url}`
  url = url?.endsWith("/") ? url : `${url}/`
  return url
}
