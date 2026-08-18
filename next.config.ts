import path from "node:path";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Pin the workspace root. Without this Turbopack walks up looking for a
    // lockfile, finds one in the user's home directory, and warns that it is
    // declining to treat the whole home directory as the project.
    root: path.resolve(import.meta.dirname),
  },
};

export default nextConfig;
