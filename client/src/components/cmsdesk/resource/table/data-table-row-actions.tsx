'use client';

import ResourceEditButton from '@/components/cmsdesk/resource/buttons/resource-edit-button';
import { Row } from '@tanstack/react-table';
import { ResourceBriefResponseDto } from '@/types/collection';

interface DataTableRowActionsProps {
  row: Row<ResourceBriefResponseDto>;
}

export function DataTableRowActions({
  row,
}: DataTableRowActionsProps) {
  return <ResourceEditButton id={row.original.id} />;
}
