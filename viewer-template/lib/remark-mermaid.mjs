import { visit } from 'unist-util-visit';

/**
 * Convert ```mermaid fenced code blocks into a `<Mermaid chart="..." />`
 * MDX element. The `Mermaid` component is registered in components/mdx.tsx.
 *
 * Fumadocs 15.6.x does not ship a built-in mermaid remark plugin, so we
 * provide this minimal one. It runs before MDX compilation.
 */
export function remarkMermaid() {
  return (tree) => {
    visit(tree, 'code', (node, index, parent) => {
      if (!parent || index === undefined || node.lang !== 'mermaid') return;

      parent.children[index] = {
        type: 'mdxJsxFlowElement',
        name: 'Mermaid',
        attributes: [
          {
            type: 'mdxJsxAttribute',
            name: 'chart',
            value: node.value,
          },
        ],
        children: [],
      };
    });
  };
}
