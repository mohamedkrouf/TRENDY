import { useEffect, useState } from "react"
import SoftBackdrop from "../components/SoftBackdrop"
import { type IThumbnail } from "../assets/assets"
import { Link, useNavigate } from "react-router-dom"
import { ArrowUpRight, DownloadIcon, TrashIcon } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import api from "../configs/api"
import toast from "react-hot-toast"

const MyGeneration = () => {
  /* we need a loading state if the tumb are availabe & !loading -> displayed else display generating ... or no thumb generated yet */
  const [thumbnails, setThumbnails] = useState<IThumbnail[]>([])
  const [loading, setLoading] = useState(false)

  const aspectRatioClassMap : Record<string, string> = {
    '16:9': 'aspect-video',
    '1:1': 'aspect-square',
    '9:16': 'aspect-[9/16]'
  }
  
  const {isLoggedIn} = useAuth()
  const navigate = useNavigate()

  /* a func to fetch thumbnail (from dummydate for the moment) */
  const fetchThumbnails = async () => {
   /*  setThumbnails(dummyThumbnails as unknown as IThumbnail[])
    setLoading(false) */
    try {
      setLoading(true)
      const {data} = await api.get('/api/user/thumbnails')
      console.log(data)
      setThumbnails(data.thumbnail || [])/* if we have thumbnails we set them else we set an empty array */
    } catch (error: any) {
      console.error('Error fetching thumbnails:', error)
      toast.error(error?.response?.data?.message || error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = (image_url: string) => {
    /* this is claude generated code */
    try {
      /* window.open(image_url, '_blank'); *//* open the image in a new tab */
      /*  */
      const link = document.createElement('a');
      link.href = image_url.replace('/upload/', '/upload/fl_attachment/'); /* this is a trick to force download in cloudinary */
      link.download = `thumbnail-${Date.now()}.png`;
      
      document.body.appendChild(link); 
      link.click();
      link.remove();
    } catch (error: any) {
      console.error('Download failed:', error);
      toast.error(error?.response?.data?.message || error.message)
    }
    /* this is kinda diff from the y__t */
  }

  const handleDelete = async (id: string) => {
    try {
      /* add confirmation dialog */
      const confirm = window.confirm('Are you sure you want to delete this thumbnail?')
      if (!confirm) return; /* if the user cancels the deletion we return early */
      const { data } = await api.delete(`/api/thumbnail/delete/${id}`)
      toast.success(data.message)
      /* after deleting we need to update the displayed thumbnails, we can do that by filtering out the deleted thumbnail from the state */
      setThumbnails(thumbnails.filter((t) => t._id !== id))
    } catch (error: any) {
      console.error('Error deleting thumbnails:', error)
      toast.error(error?.response?.data?.message || error.message)
    }
  }


  useEffect(()=>{
    if(isLoggedIn){
      fetchThumbnails()
    }
  },[isLoggedIn])/* we will fetch the thumbnails whenever the user log in status changes */
  return (
    <>
      <SoftBackdrop/>
      <div className="mt-32 min-h-screen px-6 md:px-16 lg:px-24 xl:px-32">
        {/* header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-200">My Generations</h1>
          <p className="text-sm text-zinc-400 mt-1">View and manage all your AI-generated thumbnails</p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="rounded-2xl bg-white/6 border border-white/10 animate-pulse h-[260px]"/>
            ))}
          </div>
        )}

        {/* empty state */}
        {/* there is no thumbnails */}
        {!loading && thumbnails.length === 0 && (
          <div className="text-center py-24">
              <h3 className="text-lg font-semibold text-zinc-200">No thumbnails yet</h3>
              <p className="text-sm text-zinc-400 mt-2">Generate your first thumbnail to see it here</p>
          </div>
        )}

        {/* Thumbnail Grid */}
        {!loading && thumbnails.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-8 items-start">
            {thumbnails.map((thumb:IThumbnail)=>{
              const aspectClass = aspectRatioClassMap[thumb.aspect_ratio || '16:9'] 
              return (
                <div key={thumb._id} onClick={()=>navigate(`/generate/${thumb._id}`)} className={`mb-8 group relative rounded-2xl bg-white/6 border border-white/10 
                transition shadow-xl break-inside-avoid cursor-pointer ${aspectClass}`}>
                  {/* image */}
                  <div className={`relative rounded-t-2xl overflow-hidden ${aspectClass} bg-black`}>
                  {thumb.image_url? (
                    <img src={thumb.image_url} alt={thumb.title} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"/>
                    
                  ) : (
                    <div className="flex items-center justify-center w-full h-full p-4 text-sm text-zinc-400">
                      {thumb.isGenerating ? 'Generating...' : 'No preview available'}
                    </div>
                  )}

                  {thumb.isGenerating && (
                    <div className="absolute inset-0 flex items-center justify-center text-sm font-medium bg-black/50 text-white">
                      Generating...
                    </div>
                  )}

                  </div>

                  {/* content (like details for the page (delete, edit, download, title, aspect ratio)) */}

                  <div className="p-4 space-y-2">
                    <h3 className="text-sm font-semibold text-zinc-100 line-clamp-2">{thumb.title}</h3>
                    <div className="flex flex-wrap gap-2 text-xs text-zinc-400">
                      {/* thumbnail style, color scheme, aspect ratio */}
                      <span className="px-2 py-0.5 rounded bg-white/8">{thumb.style}</span>
                      <span className="px-2 py-0.5 rounded bg-white/8">{thumb.color_scheme}</span>
                      <span className="px-2 py-0.5 rounded bg-white/8">{thumb.aspect_ratio}</span>
                    </div>
                    <p className="text-xs text-zinc-400">{new Date(thumb.createdAt!).toDateString()}</p>

                  </div>
                  
                  <div onClick={(e)=>e.stopPropagation()} className="absolute bottom-2 right-2 max-sm:flex sm:hidden group-hover:flex gap-1.5 transition-opacity">
                    {/* delete icon */}
                    <TrashIcon onClick={()=>handleDelete(thumb._id)} className="size-6 bg-black/50 p-1 rounded hover:bg-red-600 transition-colors"/>
                    {/* download icon */}
                    <DownloadIcon onClick={()=>handleDownload(thumb.image_url!)} className="size-6 bg-black/50 p-1 rounded hover:bg-red-600 transition-colors"/>
                    {/* arrow up right icon (preview in yt layout)*/}
                    <Link target="_blank" to={`/preview?thumbnail_url=${thumb.image_url}&title=${thumb.title}`}>
                      <ArrowUpRight className="size-6 bg-black/50 p-1 rounded hover:bg-red-600 transition-colors"/>
                    </Link>
                  </div>
 
                </div>
              )
            })}
          </div>
        )}
      
      </div>
    </>
  )
}

export default MyGeneration