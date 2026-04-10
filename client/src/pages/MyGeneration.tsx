import { useEffect, useState } from "react"
import SoftBackdrop from "../components/SoftBackdrop"
import { dummyThumbnails, type IThumbnail } from "../assets/assets"

const MyGeneration = () => {
  /* we need a loading state if the tumb are availabe & !loading -> displayed else display generating ... or no thumb generated yet */
  const [thumbnails, setThumbnails] = useState<IThumbnail[]>([])
  const [loading, setLoading] = useState(false)
  
  /* a func to fetch thumbnail (from dummydate for the moment) */
  const fetchThumbnails = async () => {
    setThumbnails(dummyThumbnails as unknown as IThumbnail[])
    setLoading(false)
  }

  const handleDownload = (image_url: string) => {
    /* this is claude generated code */
    try {
      window.open(image_url, '_blank');/* open the image in a new tab */
      /*  */
      const link = document.createElement('a');
      link.href = image_url;
      link.download = `thumbnail-${Date.now()}.png`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download thumbnail. Please try again.');
    }
  }

  const handleDelete = async (id: string) => {
      console.log(id)
  }


  useEffect(()=>{
    fetchThumbnails()
  },[])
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
      </div>
    </>
  )
}

export default MyGeneration