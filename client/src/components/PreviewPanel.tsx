import { DownloadIcon, ImageIcon, Loader2Icon } from "lucide-react";
import type { AspectRatio, IThumbnail } from "../assets/assets";

const PreviewPanel = ({thumbnail, isLoading, aspectRatio} : {thumbnail: IThumbnail | null; isLoading: boolean; aspectRatio: AspectRatio}) => {
    const aspectClasses = {
        '16:9': 'aspect-video',
        '1:1': 'aspect-square',
        '9:16': 'aspect-[9/16]'
    } as Record<AspectRatio, string>

    /* creating a function to donwload the image */
    const onDownload = () => {
        if (!thumbnail?.image_url) return; 
        /* window.open(thumbnail.image_url, '_blank'); *//* open the image in a new tab */
        const link = document.createElement('a');
        /* the bottom code is for try purposes it doesnt exists in the tutorial */
        link.href = thumbnail?.image_url?.replace('/upload/', '/upload/fl_attachment/'); /* this is a trick to force download in cloudinary */

        link.download = thumbnail?.title || 'thumbnail';
        document.body.appendChild(link);
        link.click();
        link.remove();
        
    };

return (
    <div className="relative mx-auto w-full max-w-2xl">
        <div className={`relative overflow-hidden ${aspectClasses[aspectRatio]}`}>
            {/* Loading state : based on the upper state we will determine the displayed msg */}
            {isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/25">
                    <Loader2Icon className="size-8 animate-spin text-zinc-400"/>
                    <div className="text-center">
                        <p className="text-sm font-medium text-zinc-200"> 
                            Your thumbnail is being generated...
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                            This may take 10-20 seconds.
                        </p>
                    </div>
                </div>
            )}
            {/* thumbnail is ready (checking if image url is available) */}
            {/* and maybe here ull add the downlaod button */}
            {!isLoading && thumbnail?.image_url && (
                <div className="group relative h-full w-full">
                    <img src={thumbnail?.image_url} alt={thumbnail.title} 
                    className="h-full w-full object-cover "/>
                    {/* we want the button to be displayed only when we hover over the image */}
                    <div className="absolute inset-0 flex items-end justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={onDownload} type="button" className="mb-6 flex items-center gap-2 rounded-md px-5 py-2.5 text-xs font-medium
                         transition bg-white/40 ring-2 ring-white/40 backdrop-blur hover:scale-105 active:scale-95">
                            <DownloadIcon className="size-4" />
                            Download Thumbnail
                        </button>
                    </div>
                </div>

            )}
        {/* empty state loading false + no thumbnail */}
        {!isLoading && !thumbnail?.image_url && (
            <div className="absolute inset-0 m-2 flex flex-col items-center justify-center gap-4 rounded-lg border-2 
            border-dashed border-white/20 bg-black/25">
                <div className="max-sm:hidden flex size-20 items-center justify-center rounded-full bg-white/10">
                    <ImageIcon className="size-10 text-white opacity-50"/>
                </div>

                <div className="px-4 text-center">
                    <p className="font text-zinc-200">Generate Your First Thumbnail</p>
                    <p className="mt-1 text-xs text-zinc-400">Fill out the form and click generate</p>
                </div>


            </div>
        )}
        </div>
    </div>
  )
}

export default PreviewPanel