import Image from "next/image";

type ThumbnailProps = React.ComponentProps<typeof Image> & {
  containerClassName?: string;
};

export default function Thumbnail({
  containerClassName = "aspect-square h-full w-96 items-center",
  ...props
}: ThumbnailProps) {
  if (!props.src) {
    return (
      <div className={containerClassName}>
        <Image className="h-full w-full object-contain" {...props} />
      </div>
    );
  }

  if (props.src.toString().startsWith("https://drive.google.com")) {
    return (
      <div className={`${containerClassName} flex items-center justify-center`}>
        <iframe
          src={getGoogleDriveThumbnailUrl(props.src.toString())}
          title={props.alt || "Google Drive preview"}
          width="100%"
          height="100%"
          allow="autoplay"
          className="aspect-[2/3] max-h-full max-w-full border-0"
        />
      </div>
    );
  }

  return (
    <div className={containerClassName}>
      <Image
        className="h-full w-full object-contain object-center"
        {...props}
      />
    </div>
  );
}

function getGoogleDriveThumbnailUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.hostname !== "drive.google.com") return value;

    const fileId =
      url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] ??
      url.searchParams.get("id");
    return fileId
      ? `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview?autoplay=1&loop=1`
      : value;
  } catch {
    return value;
  }
}
