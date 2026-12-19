export function appPath(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}
