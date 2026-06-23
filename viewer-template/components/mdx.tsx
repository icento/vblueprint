import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { Mermaid } from '@/components/mermaid';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    // remarkMdxMermaid rewrites ```mermaid blocks to <Mermaid chart="..." />.
    Mermaid,
    ...components,
  };
}
