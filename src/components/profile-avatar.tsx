type ProfileAvatarProps = {
  name: string;
  fallback: string;
  imageUrl?: string | null;
  size?: "sm" | "md";
};

const sizeClasses = {
  sm: "h-9 w-9 text-sm",
  md: "h-11 w-11 text-base",
};

export function ProfileAvatar({
  name,
  fallback,
  imageUrl,
  size = "md",
}: ProfileAvatarProps) {
  return (
    <div
      className={`inline-flex items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[rgba(45,168,255,0.12)] font-semibold text-white ${sizeClasses[size]}`}
      title={name}
    >
      {imageUrl ? (
        // biome-ignore lint/performance/noImgElement: Next Image is unnecessary for tiny avatar chrome
        <img
          src={imageUrl}
          alt={name}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span>{fallback}</span>
      )}
    </div>
  );
}
