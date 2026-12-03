'use client';

import ResourceEditButton from '@/components/cmsdesk/resource/buttons/resource-edit-button';
import { Row } from '@tanstack/react-table';

interface DataTableRowActionsProps<TData> {
  row: Row<TData>;
}

export function DataTableRowActions<TData>({
  row,
}: DataTableRowActionsProps<TData>) {
  return (
    <ResourceEditButton id={row.getValue('id')} />
  );
}
