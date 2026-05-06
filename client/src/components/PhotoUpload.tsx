    // components/PhotoUpload.tsx
    import { UserIcon, XIcon } from "lucide-react";
    import { useRef } from "react";

    interface PhotoUploadProps {
        photoPreview: string | null;
        onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
        onRemove: () => void;
    }

    const PhotoUpload = ({ photoPreview, onUpload, onRemove }: PhotoUploadProps) => {
        const inputRef = useRef<HTMLInputElement>(null);

        const handleRemove = () => {
            onRemove();
            if (inputRef.current) {
                inputRef.current.value = ""; // ← reset input so same file can be re-selected
            }
        };

        return (
            <div className="space-y-2">
                <label className="block text-sm font-medium">
                    User Photo <span className="text-xs text-zinc-400">(Optional)</span>
                </label>

                <div className="flex items-center gap-4">
                    <div className="size-16 rounded-xl bg-white/8 border border-white/12 overflow-hidden flex items-center justify-center flex-shrink-0">
                        {photoPreview ? (
                            <img src={photoPreview} alt="user" className="w-full h-full object-cover" />
                        ) : (
                            <UserIcon className="size-8 text-zinc-500" strokeWidth={1.5} />
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="photo-upload"
                            className="cursor-pointer px-4 py-2 text-sm rounded-lg bg-white/8 border border-white/12 hover:bg-white/12 transition text-center"
                        >
                            {photoPreview ? "Change Photo" : "Upload Photo"}
                        </label>
                        <input
                            ref={inputRef}  // ← attach ref
                            id="photo-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={onUpload}
                        />
                        {photoPreview && (
                            <button
                                type="button"
                                onClick={handleRemove}  // ← use local handler
                                className="flex items-center justify-center gap-1 text-xs text-red-400 hover:text-red-300 transition"
                            >
                                <XIcon className="size-3" />
                                Remove
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    export default PhotoUpload;