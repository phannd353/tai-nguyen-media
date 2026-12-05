import ResourceTableEmpty from "@/components/cmsdesk/resource/resource-empty-table";
import ResourceRefreshOnce from "@/components/cmsdesk/resource/resource-refresh-once";
import ResourceTableTitle from "@/components/cmsdesk/resource/resource-table-title";
import { columns } from "@/components/cmsdesk/resource/table/columns";
import { DataTable } from "@/components/cmsdesk/resource/table/data-table";
import { protectedResourceConfig } from "@/config/cmsdesk";
import { getCategories } from "@/services/category.service";
import { getResources } from "@/services/resource.service";
import { ResourceBriefResponseDto } from "@/types/collection";
import { Metadata } from "next";
import { FC } from "react";

export const revalidate = 0;

export const metadata: Metadata = {
  title: protectedResourceConfig.title,
  description: protectedResourceConfig.description,
};

interface ResourcesPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

async function findResourcesHandler(
  query: Record<string, string | string[] | undefined>,
): Promise<ResourceBriefResponseDto[] | undefined> {
  try {
    const page = typeof query.page === "string" ? query.page : "1";
    const limit = typeof query.limit === "string" ? query.limit : "100";
    const search =
      typeof query.search === "string" && query.search !== "refresh"
        ? query.search
        : undefined;
    const { data } = await getResources({
      page,
      limit,
      ...(search ? { search } : {}),
    });
    return data;
  } catch (error) {
    console.error(error);
  }
}

const ResourcesPage: FC<ResourcesPageProps> = async ({ searchParams }) => {
  const resolvedSearchParams = await searchParams;
  let resources = await findResourcesHandler(resolvedSearchParams);
  const { data: categories } = await getCategories({ limit: "100" });

  if (!resources) {
    // notFound();
    resources = [];
  }
  return (
    <div className="container p-4 sm:p-6 lg:p-8">
      {resources?.length && resources?.length > 0 ? (
        <>
          <ResourceTableTitle />
          <DataTable
            data={resources}
            columns={columns}
            categories={[
              ...categories.map((cat) => ({
                value: cat.id,
                label: cat.name,
              })),
              {
                label: "Uncategorized",
                value: "uncategorized",
              },
            ]}
          />
        </>
      ) : (
        <ResourceTableEmpty />
      )}
      <ResourceRefreshOnce />
    </div>
  );
};

export default ResourcesPage;
