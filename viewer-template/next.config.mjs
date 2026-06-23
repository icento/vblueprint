import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // Content is read from sibling folders outside this app dir (../system, ../requests).
  outputFileTracingRoot: process.cwd(),
};

export default withMDX(config);
