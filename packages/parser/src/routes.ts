
export function extractRoutes(
  code: string
) {

  const routes: string[] =
    [];

  const regex =
    /path\s*=\s*["'`](.*?)["'`]/g;

  let match;

  while (
    (
      match =
        regex.exec(code)
    ) !== null
  ) {

    routes.push(
      match[1]
    );

  }

  return routes;
}
