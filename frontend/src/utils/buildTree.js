export function buildTree(directories) {
  const map = new Map();
  const roots = [];

  directories.forEach((d) => map.set(d.id, { ...d, children: [] }));

  directories.forEach((d) => {
    const node = map.get(d.id);
    if (d.parent_id && map.has(d.parent_id)) {
      map.get(d.parent_id).children.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
}
