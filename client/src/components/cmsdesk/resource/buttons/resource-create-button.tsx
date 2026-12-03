"use client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { protectedResourceConfig } from "@/config/cmsdesk";
import { createResource } from "@/services/resource.service";
import { useAuthenticate, useAuth } from "@better-auth-ui/react";
import { Loader2 as SpinnerIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const ResourceCreateButton = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { authClient } = useAuth();
  const { data: session } = useAuthenticate(authClient);
  const router = useRouter();

  async function createResourceHandler() {
    setIsLoading(true);
    try {
      if (!session?.user.id) {
        toast.error(protectedResourceConfig.errorCreate);
        return;
      }

      const response = await createResource({
        title: protectedResourceConfig.untitled,
        slug: `untitled-${Math.random().toString(36).substring(2, 8)}`,
        price: 0,
      });

      if (response.data?.success) {
        toast.success(protectedResourceConfig.successCreate);
        router.refresh();
        router.push(`/cmsdesk/resources/${response.data.id}`);
      } else {
        toast.error(response.message || protectedResourceConfig.errorCreate);
      }
    } catch (error) {
      console.error("Error creating resource:", error);
      toast.error(protectedResourceConfig.errorCreate);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        onClick={createResourceHandler}
        disabled={isLoading}
        className="flex items-center rounded-md px-3.5 py-2.5 shadow-sm"
      >
        {isLoading && <SpinnerIcon className="mr-2 h-4 w-4 animate-spin" />}
        {protectedResourceConfig.newResource}
      </Button>
      <AlertDialog open={isLoading} onOpenChange={setIsLoading}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center">
              {protectedResourceConfig.pleaseWait}
            </AlertDialogTitle>
            <AlertDialogDescription className="mx-auto text-center">
              <SpinnerIcon className="h-6 w-6 animate-spin" />
            </AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ResourceCreateButton;
