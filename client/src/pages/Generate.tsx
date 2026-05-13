import { useEffect, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { colorSchemes, type AspectRatio, type IThumbnail, type ThumbnailStyle } from "../assets/assets"
import SoftBackdrop from "../components/SoftBackdrop"
import AspectRatioSelector from "../components/AspectRatioSelector"
import StyleSelector from "../components/StyleSelector"
import ColorSchemeSelector from "../components/ColorSchemeSelector"
import PreviewPanel from "../components/PreviewPanel"
import { useAuth } from "../context/AuthContext"
import {toast} from "react-hot-toast"
import api from "../configs/api"
import PhotoUpload from "../components/PhotoUpload"
import CreatorStyleSelector from "../components/CreatorStyleSelector"


const Generate = () => {
  
  const {id} = useParams()
  const {pathname} = useLocation()
  const navigate = useNavigate()
  const {isLoggedIn} = useAuth()


  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [additionalDetails, setAdditionalDetails] = useState('')
  const [thumbnail, setThumbnail] = useState<IThumbnail | null>(null)

  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9')
  const [colorSchemeId, setColorSchemeId] = useState<string>(colorSchemes[0].id)
  const [style, setStyle] = useState<ThumbnailStyle>('Bold & Graphic')

  const [styleDropdownOpen, setStyleDropdownOpen] = useState(false)/* the state of the dropdown menu */
 
  const [creatorStyleId, setCreatorStyleId] = useState<string | null>(null)
  const [creatorStyleContent, setCreatorStyleContent] = useState<string | null>(null)


  /* states and handler function for user photo upload */
  const [userPhoto, setUserPhoto] = useState<string | null>(null)
  const [userPhotoMime, setUserPhotoMime] = useState<string>('image/jpeg') /* to tell gemini what type of image it is */
  const [photoPreview, setPhotoPreview] = useState<string | null>(null) /* to display the preview of the uploaded photo */
  
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast.error('Photo must be under 5MB')
      return
  }
    setUserPhotoMime(file.type)
    const reader = new FileReader()
    reader.onloadend = () => {
        const result = reader.result as string
        setPhotoPreview(result) // for UI preview
        setUserPhoto(result.split(',')[1]) // base64 only, strip prefix
    }
    reader.readAsDataURL(file)
  }


  /* the generation function */
  const  handleGenerate = async () => {
    if (!isLoggedIn) {
      navigate('/login')
      return /* in the y-tu toast notifi is being used without using navigate */
    }
    /* if the user is logged in  */
    if(!title.trim()) return toast.error('Please enter a title or topic for your thumbnail.')
      setLoading(true)
    
    /* here we will send the data to the backend and get the generated thumbnail and then we will set the thumbnail state to the generated thumbnail */
    /* first we define the api payload */
    const api_payload = {
      title,
      prompt: additionalDetails,
      style,
      aspect_ratio: aspectRatio,
      color_scheme: colorSchemeId,
      text_overlay: true, 
      user_photo: userPhoto,         
      user_photo_mime: userPhotoMime ,
      creator_style: creatorStyleContent
    }  
    /* make the api call */
    const {data} = await api.post('/api/thumbnail/generate', api_payload)
    if(data.thumbnail){
      navigate(`/generate/`+ data.thumbnail._id)/* navigate to the generated thumbnail page */
      /* insert the thumbnail id into the url */
      toast.success(data.message)
    }
  
  } 
  
  const fetchThumbnail = async () => {
    /* if(id){
      const thumbnail : any = dummyThumbnails.find((thumb) => thumb._id === id)
      setThumbnail(thumbnail)
      setAdditionalDetails(thumbnail.user_prompt)
      setTitle(thumbnail.title)
      setColorSchemeId(thumbnail.color_scheme)
      setAspectRatio(thumbnail.aspect_ratio)
      setStyle(thumbnail.style)
      setLoading(false)
    } */
    /* keep this for future functionalities (see Generations in the landing page inshallah) */
    try {
      const {data} = await api.get(`/api/user/thumbnail/${id}`)
      setThumbnail(data?.thumbnail as IThumbnail)
      setLoading(!data?.thumbnail?.image_url)/* if we have the thumbnail but it does not have the image url that means the thumbnail is still being generated so we set loading to true */
      setAdditionalDetails(data?.thumbnail?.user_prompt)
      setTitle(data?.thumbnail?.title)
      setColorSchemeId(data?.thumbnail?.color_scheme)
      setAspectRatio(data?.thumbnail?.aspect_ratio)
      setStyle(data?.thumbnail?.style)
    } catch (error: any) {
      console.error(error)
      toast.error(error?.response?.data?.message || error.message)
    }
  }
  /* the fetch Thumbnail function will be executed whenever we have an id of thumbnail */
  useEffect(()=>{
    if(isLoggedIn && id){
      fetchThumbnail()
    }
    if(id && loading && isLoggedIn){
      const interval = setInterval(()=>{
        fetchThumbnail()
      }, 5000)/* we will fetch the thumbnail every 5 seconds until we get the image url */
      return () => clearInterval(interval)/* clear the interval when the component unmounts or when the id changes */
    }
  },[id, loading, isLoggedIn]) /* so the the thumb could be generated after 5 sec we make sure as long as loading true we keep seeing if it got generated or not */

  /* going to add another useEffect */
  useEffect(() => {
    if(!id && thumbnail) {
      setThumbnail(null)
    }

  },[pathname])/* this useEffect will be executed whenever the pathname changes (when we navigate to a different thumbnail) so we will reset the states to the default values */

  return (
    <>
    <SoftBackdrop/>
    <div className="pt-24 min-h-screen">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8">  
        <div className="grid lg:grid-cols-[400px_1fr] gap-8">
          {/* left panel */}
            <div className={`space-y-6 ${id && 'pointer-events-none' }`}>
              <div className="p-6 rounded-2xl bg-white/8 border border-white/12 shadow-xl space-y-6">
              {/* group title and description */}
              <div>
                <h2 className="text-xl font-bold text-zinc-100 mb-1">Create Your Thumbnail</h2>
                <p className="text-sm text-zinc-400">Describe your vision and let AI bring it to life</p>
              </div>

              <div className="space-y-5">
                {/* input field */}
                <div className="space-y-2">
                  <label htmlFor="title" className="block text-sm font-medium text-zinc-300">Title or Topic</label>
                  
                  <input
                    type="text"
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={100}
                    className="w-full px-4 py-3 rounded-lg bg-white/8 border border-white/12  text-zinc-100 placeholder:text-zinc-400
                     focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    placeholder="E.g., The Future of AI in Healthcare"
                  />
                  
                  <div className="flex justify-end">  
                    <span className="text-xs text-zinc-400">
                      {title.length}/100{/* indicates the lenght of the input text */}
                      </span>
                  </div>
                
                </div>
                {/* aspect ration selector */}
                <AspectRatioSelector value={aspectRatio} onChange={setAspectRatio} />
                {/* style selector */}
                <StyleSelector value={style} onChange={setStyle} isOpen={styleDropdownOpen} setIsOpen={setStyleDropdownOpen} />
                {/* color scheme selector */}
                <ColorSchemeSelector value={colorSchemeId} onChange={setColorSchemeId} />
                {/* photo upload */}
                {!(id) && (
                  <PhotoUpload photoPreview={photoPreview} onUpload={handlePhotoUpload} onRemove={() => { setUserPhoto(null); setPhotoPreview(null) }}/>
                )}
                {/* creator style selector */}
                {!id && (
                  <CreatorStyleSelector value={creatorStyleId} onChange={(id, content) => {setCreatorStyleId(id); setCreatorStyleContent(content)}} />
                )}
                {/* details */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium">
                    Additional Prompts <span className="text-xs text-zinc-400">(Optional)</span>
                  </label>

                  <textarea value={additionalDetails} onChange={(e)=>setAdditionalDetails(e.target.value)} rows={3} placeholder="Add any specific elements, mood, or style preferences..." 
                    className="w-full px-4 py-3 rounded-lg bg-white/6 border border-white/12 bg-black/20 text-zinc-100
                    placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
                  />
    
                </div>

              </div>
              
              
              {/* Butoon (will be displayed whenever the id is not available*/}
              {!id && (
                <button onClick={handleGenerate} className="text-[15px] w-full py-3.5 rounded-xl font-medium bg-linear-to-b from-pink-500 to-red-600 hover:from-red-700 disabled:cursor-not-allowed transition-colors">
                  {loading ?'Generating...' : 'Generate'}
                </button>
              )}
              </div>
            </div>  
          {/* right panel */}
            <div>
                <div className="p-6 rounded-2xl bg-white/8 border border-white/10 shadow-xl">
                  <h2 className="text-lg font-semibold text-zinc-100 mb-4">Preview</h2>
                  <PreviewPanel thumbnail={thumbnail} isLoading={loading} aspectRatio={aspectRatio} />  
                </div>
            </div> 
        </div>

      </main>

    </div>
    </>
  )


}
export default Generate