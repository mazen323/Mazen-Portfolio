import { useEffect, useState } from "react";

/** This page's own web vitals, measured in the visitor's browser as they load. */
export default function useLiveVitals() {
  const [vitals, setVitals] = useState({});

  useEffect(() => {
    let alive = true;
    const set = (key) => (metric) => alive && setVitals((s) => ({ ...s, [key]: metric.value }));
    import("web-vitals").then(({ getCLS, getFCP, getLCP, getTTFB }) => {
      getFCP(set("FCP"));
      getLCP(set("LCP"), true);
      getCLS(set("CLS"), true);
      getTTFB(set("TTFB"));
    });
    return () => {
      alive = false;
    };
  }, []);

  return vitals;
}

export const VITAL_FORMAT = {
  FCP: (v) => `${(v / 1000).toFixed(2)}s`,
  LCP: (v) => `${(v / 1000).toFixed(2)}s`,
  CLS: (v) => v.toFixed(2),
  TTFB: (v) => `${Math.round(v)}ms`,
};
