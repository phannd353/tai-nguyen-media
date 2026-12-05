"use client";

import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect } from "react";

const ResourceRefreshOnce = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.get("search");

  useEffect(() => {
    if (search === "refresh") {
      router.replace("/cmsdesk/resources");
    }
  }, [search, router]);
  return null;
};

export default ResourceRefreshOnce;
