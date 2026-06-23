import { docs, meta } from '@/.source';
import { loader } from 'fumadocs-core/source';
import { createMDXSource } from 'fumadocs-mdx';

// Combine the two collections (scanned from ../system and ../requests) into a
// single Fumadocs source rooted at /docs.
export const source = loader({
  baseUrl: '/docs',
  source: createMDXSource(docs, meta),
});
