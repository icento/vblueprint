import {
  defineCollections,
  defineConfig,
  frontmatterSchema,
  metaSchema,
} from 'fumadocs-mdx/config';
import { remarkMermaid } from './lib/remark-mermaid.mjs';

// The viewer lives at docs/.viewer/. The real Markdown lives in sibling folders
// one level up: ../system and ../requests. We scan exactly those two folders in
// place (no copying). We do NOT point `dir` at the parent `..`, because that
// would also watch this app's own generated output and cause a rebuild loop.
const dir = ['../system', '../requests'];

export const docs = defineCollections({
  type: 'doc',
  dir,
  // Default schema only requires title/description and tolerates other YAML
  // frontmatter keys (extra keys are ignored, not errored).
  schema: frontmatterSchema,
});

export const meta = defineCollections({
  type: 'meta',
  dir,
  schema: metaSchema,
});

export default defineConfig({
  mdxOptions: {
    // Turn ```mermaid code blocks into <Mermaid chart="..." /> components.
    remarkPlugins: [remarkMermaid],
  },
});
