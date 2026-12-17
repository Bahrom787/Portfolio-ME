"use client";

import { useEffect, useState } from "react";

// A template re-mounts on every navigation, which replays a short fade.
// The very first page load is not faded: content that starts at opacity 0 is
// not counted as painted, which would delay the Largest Contentful Paint.
let firstLoad = true;

export default function Template({ children }: { children: React.ReactNode }) {
  const [animate] = useState(() => !firstLoad);
  useEffect(() => {
    firstLoad = false;
  }, []);
  return <div className={animate ? "page-enter" : undefined}>{children}</div>;
}
