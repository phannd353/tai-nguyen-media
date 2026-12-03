import Editor from "@/components/cmsdesk/resource/editor";
import { Separator } from "@/components/ui/separator";
import { protectedEditorConfig } from "@/config/cmsdesk";
import { getResource } from "@/services/resource.service";
import { getCategories } from "@/services/category.service";
import { notFound } from "next/navigation";

export const revalidate = 0;

interface ResourceEditorPageProps {
  params: Promise<{ resourceId: string }>;
}

async function getResourceHandler(resourceId: string) {
  "use server";
  const res = await getResource(resourceId);

  if (!res.data) {
    console.log("Error has occured while getting resource data");
    console.log("Error message : ", res.message);
    return null;
  }

  return res.data;
}

export default async function ResourceEditorPage({
  params,
}: ResourceEditorPageProps) {
  const resolvedParams = await params;

  const resource = await getResourceHandler(resolvedParams.resourceId);
  const categoriesResponse = await getCategories({ limit: "100" });

  if (!resource) {
    notFound();
  }

  return (
    <div className="container px-10">
      <div>
        <h3 className="text-lg font-medium">{protectedEditorConfig.title}</h3>
        <p className="py-2 text-sm text-muted-foreground">
          {protectedEditorConfig.description}
        </p>
      </div>
      <Separator className="mb-5" />
      <Editor
        resource={resource}
        categories={categoriesResponse.data}
      />
    </div>
  );
}
