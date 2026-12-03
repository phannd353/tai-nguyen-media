import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { protectedEditorConfig } from "@/config/cmsdesk";
import { shimmer, toBase64 } from "@/utils";
import { Loader2 as SpinnerIcon, TrashIcon } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Dispatch, FC, SetStateAction, useState } from "react";
import { toast } from "sonner";

type Dispatcher<S> = Dispatch<SetStateAction<S>>;

interface EditorUploadCoverImageItemProps {
  userId: string;
  resourceId: string;
  fileName?: string;
  imageUrl: string;
  deleteCoverHandler: () => void;
}

const EditorUploadCoverImageItem: FC<EditorUploadCoverImageItemProps> = ({
  userId,
  resourceId,
  fileName,
  imageUrl,
  deleteCoverHandler,
}) => {
  const router = useRouter();
  const [isDeleteLoading, setIsDeleteLoading] = useState<boolean>(false);

  async function deleteImage() {
    setIsDeleteLoading(!isDeleteLoading);
    deleteCoverHandler();

    if (true) {
      setIsDeleteLoading(false);
      // toast.success(protectedEditorConfig.successMessagesDeleteImage);
      router.refresh();
    } else {
      setIsDeleteLoading(false);
      // toast.error(protectedEditorConfig.errorMessagesDeleteImage);
    }
  }
  return (
    <div className="col-span-full max-w-2xl">
      <Image
        src={
          imageUrl || imageUrl !== ""
            ? imageUrl
            : "/assets/image/not-found.webp"
        }
        className="mb-5 rounded-lg shadow-sm"
        alt="Cover image"
        height={400}
        width={600}
        priority
        placeholder={`data:image/svg+xml;base64,${toBase64(shimmer(400, 600))}`}
      />
      <Button
        variant="outline"
        type="button"
        onClick={deleteImage}
        disabled={isDeleteLoading}
      >
        <TrashIcon className="mr-2 h-4 w-4" />
        {protectedEditorConfig.deleteImage}
      </Button>
      {/*<AlertDialog>
        <AlertDialogTrigger render={<Button variant="outline" type="button" />}>
            <TrashIcon className="mr-2 h-4 w-4" />
            {protectedEditorConfig.deleteImage}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader className="">
            <AlertDialogTitle>
              {protectedEditorConfig.deleteImageQuestion}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {protectedEditorConfig.deleteImageDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="">
            <AlertDialogCancel>
              {protectedEditorConfig.cancel}
            </AlertDialogCancel>
            <AlertDialogAction onClick={deleteImage}>
              {isDeleteLoading ? (
                <SpinnerIcon className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <TrashIcon className="mr-2 h-4 w-4" />
              )}
              <span>{protectedEditorConfig.cofirm}</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>*/}
    </div>
  );
};

export default EditorUploadCoverImageItem;
