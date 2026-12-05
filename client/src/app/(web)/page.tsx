import { getTranslations } from "next-intl/server";
import { getCategories } from "@/services/category.service";
import { getResources } from "@/services/resource.service";
import { IPaginatedResponse } from "@/interfaces/response.interface";
import {
  CategoryResponseDto,
  ResourceBriefResponseDto,
} from "@/types/collection";
import { getMetadata } from "@/content/landing/metadata";
import { CLIENT_HOST } from "@/lib/config";
import ResourceCatalog from "@/components/website/resource/ResourceCatalog";

async function getAllPages<T>(
  fetchPage: (page: number) => Promise<IPaginatedResponse<T>>,
) {
  const firstPage = await fetchPage(1);
  const remainingPages = await Promise.all(
    Array.from({ length: firstPage.pagination.totalPages - 1 }, (_, index) =>
      fetchPage(index + 2),
    ),
  );

  return [firstPage.data, ...remainingPages.map((page) => page.data)].flat();
}

export default async function HomeTimePage() {
  const locale = "vi"; // Replace with your desired locale or retrieve it from params if needed
  const [metadata, resources, categories] = await Promise.all([
    getMetadata({ locale }),
    getAllPages<ResourceBriefResponseDto>((page) =>
      getResources({ page: String(page), limit: "100" }),
    ),
    getAllPages<CategoryResponseDto>((page) =>
      getCategories({ page: String(page), limit: "100" }),
    ),
  ]);

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: metadata.title,
    url: `${CLIENT_HOST}`,
    description: metadata.description,
    inLanguage: locale === "vi" ? "vi-VN" : "en-US",
    // potentialAction: {
    //   "@type": "SearchAction",
    //   target: {
    //     "@type": "EntryPoint",
    //     urlTemplate: `${CLIENT_HOST}/blog?q={search_term_string}`,
    //   },
    //   "query-input": "required name=search_term_string",
    // },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: metadata.title,
        item: `${CLIENT_HOST}`,
      },
    ],
  };

  return (
    <>
      {/* Structured Data for Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />

      <main
        className="container min-h-screen space-y-12 px-4 py-8 sm:px-6 md:space-y-16 md:px-8 lg:space-y-24 lg:px-12 lg:py-24 xl:px-16"
        itemScope
        itemType="https://schema.org/WebPage"
      >
        <link
          rel="stylesheet"
          type="text/css"
          href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css"
        />
        <ResourceCatalog resources={resources} categories={categories} />
      </main>
    </>
  );
}
