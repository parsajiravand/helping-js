/**
 * Tree data helpers (ported from helper-js; TreeData.clone rewritten).
 *
 * @module helping-js/core/tree
 */

/** Depth-first walk; `visitor` receives each node, its parent and depth (root = 0). */
export function walkTreeData<T extends object>(
  root: T,
  childrenKey: keyof T,
  visitor: (node: T, parent: T | null, depth: number) => void
): void {
  function walk(node: T | null | undefined, parent: T | null, depth: number): void {
    if (node == null) return;
    visitor(node, parent, depth);
    const ch = node[childrenKey];
    if (Array.isArray(ch)) {
      for (const child of ch as T[]) {
        walk(child, node, depth + 1);
      }
    }
  }
  walk(root, null, 0);
}

function cloneTreeNode<N>(node: N, childrenKey: string): N {
  // An array is a forest (several roots): clone each tree, not just the array.
  if (Array.isArray(node)) return node.map((n: unknown) => cloneTreeNode(n, childrenKey)) as N;
  if (node == null || typeof node !== 'object') return node;
  const copy = { ...node } as Record<string, unknown>;
  const ch = copy[childrenKey];
  if (Array.isArray(ch)) {
    copy[childrenKey] = ch.map((c: unknown) => cloneTreeNode(c, childrenKey));
  }
  return copy as N;
}

export class TreeData<T extends object> {
  data: T;
  childrenKey: string;

  constructor(data: T, childrenKey = 'children') {
    this.data = data;
    this.childrenKey = childrenKey;
  }

  /**
   * Deep copy of the tree structure: every node and children array is cloned (the root
   * may also be an array of trees). Other values on a node are copied by reference.
   */
  clone(): TreeData<T> {
    return new TreeData(cloneTreeNode(this.data, this.childrenKey), this.childrenKey);
  }
}
