export function trimContext(
  code: string
) {

  // remove large JSX blocks
  code =
    code.replace(
      /return\s*\([\s\S]*?\);/g,
      "return (/* JSX REMOVED */);"
    );

  // limit size
  return code.slice(0, 1200);
}