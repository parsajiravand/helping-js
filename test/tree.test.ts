import { describe, expect, it, vi } from 'vitest';
import { TreeData, walkTreeData } from '../src/tree';

interface MenuNode {
  label: string;
  children?: MenuNode[] | null;
}

function makeMenu(): MenuNode {
  return {
    label: 'root',
    children: [
      { label: 'a', children: [{ label: 'a1' }, { label: 'a2', children: [] }] },
      { label: 'b', children: null },
    ],
  };
}

/** Every node object reachable through `childrenKey`, in visiting order. */
function collectNodes<T extends object>(root: T, childrenKey: keyof T): T[] {
  const nodes: T[] = [];
  walkTreeData(root, childrenKey, (node) => {
    nodes.push(node);
  });
  return nodes;
}

describe('walkTreeData', () => {
  it('visits nodes depth-first in pre-order with parent and depth', () => {
    const visits: Array<[string, string | null, number]> = [];
    walkTreeData(makeMenu(), 'children', (node, parent, depth) => {
      visits.push([node.label, parent ? parent.label : null, depth]);
    });
    expect(visits).toEqual([
      ['root', null, 0],
      ['a', 'root', 1],
      ['a1', 'a', 2],
      ['a2', 'a', 2],
      ['b', 'root', 1],
    ]);
  });

  it('passes the actual node and parent objects', () => {
    const menu = makeMenu();
    const parents = new Map<MenuNode, MenuNode | null>();
    walkTreeData(menu, 'children', (node, parent) => {
      parents.set(node, parent);
    });
    const a = (menu.children as MenuNode[])[0];
    const a1 = (a.children as MenuNode[])[0];
    expect(parents.size).toBe(5);
    expect(parents.get(menu)).toBeNull();
    expect(parents.get(a)).toBe(menu);
    expect(parents.get(a1)).toBe(a);
  });

  it('follows the given children key', () => {
    interface Item {
      name: string;
      items?: Item[];
    }
    const tree: Item = { name: 'r', items: [{ name: 'x', items: [{ name: 'y' }] }, { name: 'z' }] };
    expect(collectNodes(tree, 'items').map((n) => n.name)).toEqual(['r', 'x', 'y', 'z']);
  });

  it('skips null children and ignores non-array children values', () => {
    const tree = {
      label: 'r',
      children: [null, { label: 'a', children: 'not an array' }, undefined],
    } as unknown as MenuNode;
    expect(collectNodes(tree, 'children').map((n) => n.label)).toEqual(['r', 'a']);
  });

  it('visits only the root of a leaf', () => {
    const visitor = vi.fn();
    const leaf: MenuNode = { label: 'leaf' };
    walkTreeData(leaf, 'children', visitor);
    expect(visitor).toHaveBeenCalledTimes(1);
    expect(visitor).toHaveBeenCalledWith(leaf, null, 0);
  });

  it('does nothing for a null root', () => {
    const visitor = vi.fn();
    walkTreeData(null as unknown as MenuNode, 'children', visitor);
    expect(visitor).not.toHaveBeenCalled();
  });
});

describe('TreeData', () => {
  it('holds the data and defaults childrenKey to "children"', () => {
    const data = { id: 1 };
    const tree = new TreeData(data);
    expect(tree.data).toBe(data);
    expect(tree.childrenKey).toBe('children');
    expect(new TreeData(data, 'items').childrenKey).toBe('items');
  });

  it('clone() copies every node and children array at every depth', () => {
    const data = makeMenu();
    const original = new TreeData(data);
    const copy = original.clone();

    expect(copy).toBeInstanceOf(TreeData);
    expect(copy).not.toBe(original);
    expect(copy.childrenKey).toBe('children');
    expect(copy.data).toEqual(data);

    const originalNodes = collectNodes(data, 'children');
    const copiedNodes = collectNodes(copy.data, 'children');
    expect(copiedNodes).toHaveLength(originalNodes.length);
    copiedNodes.forEach((node, i) => {
      expect(node).not.toBe(originalNodes[i]);
      expect(node.label).toBe(originalNodes[i].label);
      if (Array.isArray(node.children)) {
        expect(node.children).not.toBe(originalNodes[i].children);
      }
    });
  });

  it('clone() can be edited without touching the original', () => {
    const data = makeMenu();
    const copy = new TreeData(data).clone();
    const copiedA = (copy.data.children as MenuNode[])[0];
    copiedA.label = 'changed';
    (copiedA.children as MenuNode[]).push({ label: 'a3' });

    const originalA = (data.children as MenuNode[])[0];
    expect(originalA.label).toBe('a');
    expect(originalA.children).toHaveLength(2);
  });

  it('clone() follows a custom children key', () => {
    const data = { id: 1, items: [{ id: 2, items: [{ id: 3 }] }] };
    const copy = new TreeData(data, 'items').clone();
    expect(copy.childrenKey).toBe('items');
    expect(copy.data).toEqual(data);
    expect(copy.data.items).not.toBe(data.items);
    expect(copy.data.items[0]).not.toBe(data.items[0]);
    expect(copy.data.items[0].items[0]).not.toBe(data.items[0].items[0]);
  });

  it('clone() keeps null and non-array children values as they are', () => {
    const data = { id: 1, children: null };
    const copy = new TreeData(data).clone();
    expect(copy.data).toEqual({ id: 1, children: null });
    expect(copy.data).not.toBe(data);
  });

  it('clone() keeps null entries inside a children array', () => {
    const child = { id: 2 };
    const data = { id: 1, children: [null, child] };
    const copy = new TreeData(data).clone();
    expect(copy.data.children).toEqual([null, { id: 2 }]);
    expect(copy.data.children[1]).not.toBe(child);
  });

  it('clone() deep-copies a forest (an array of root nodes)', () => {
    // 3.0.0 only copied the outer array, so the clone shared every node.
    const forest = [makeMenu(), { label: 'solo' }];
    const copy = new TreeData(forest).clone();
    expect(copy.data).toEqual(forest);
    expect(copy.data).not.toBe(forest);
    expect(copy.data[0]).not.toBe(forest[0]);
    expect(copy.data[1]).not.toBe(forest[1]);
    const copiedA = (copy.data[0].children as MenuNode[])[0];
    copiedA.label = 'changed';
    expect((forest[0].children as MenuNode[])[0].label).toBe('a');
  });
});
