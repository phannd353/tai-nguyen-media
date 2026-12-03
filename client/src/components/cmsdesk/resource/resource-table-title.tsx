import ResourceCreateButton from '@/components/cmsdesk/resource/buttons/resource-create-button';
import { protectedResourceConfig } from '@/config/cmsdesk';

const ResourceTableTitle = () => {
  return (
    <>
      <div className="mb-5 flex flex-row border-b border-gray-200 pb-5">
        <div className="flex-none items-center justify-start">
          <h1 className="text-3xl font-bold tracking-tight">
            {protectedResourceConfig.title}
          </h1>
          <p className="text-muted-foreground">
            {protectedResourceConfig.description}
          </p>
        </div>
        <div className="flex-grow"></div>
        <div className="flex-none items-center justify-end">
          <ResourceCreateButton />
        </div>
      </div>
    </>
  );
};

export default ResourceTableTitle;
