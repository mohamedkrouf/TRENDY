import { useState } from "react"
import { useParams } from "react-router-dom"
import { colorSchemes, type AspectRatio, type IThumbnail, type ThumbnailStyle } from "../assets/assets"
import SoftBackdrop from "../components/SoftBackdrop"
import { button } from "motion/react-client"
import AspectRatioSelector from "../components/AspectRatioSelector"
import StyleSelector from "../components/StyleSelector"
import ColorSchemeSelector from "../components/ColorSchemeSelector"

const Generate = () => {
  const {id} = useParams()
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [additionalDetails, setAdditionalDetails] = useState('')
  const [thumbnail, setThumbnail] = useState<IThumbnail | null>(null)

  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9')
  const [colorSchemeId, setColorSchemeId] = useState<string>(colorSchemes[0].id)
  const [style, setStyle] = useState<ThumbnailStyle>('Bold & Graphic')

  const [styleDropdownOpen, setStyleDropdownOpen] = useState(false)/* the state of the dropdown menu */
  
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
                <h2 className="text-xl font-bold text-zinc-100 mb-1 s">Create Your Thumbnail</h2>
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
                    className="w-full px-4 py-3 rounded-lg bg-white/8 border border-white/12 bg-black/20 text-zinc-100 placeholder:text-zinc-
                    400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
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
                <button className="text-[15px] w-full py-3.5 rounded-xl font-medium bg-linear-to-b from-pink-500 to-red-600 hover:from-red-700 disabled:cursor-not-allowed transition-colors">
                  {loading ?'Generating...' : 'Generate'}
                </button>
              )}
              </div>
            </div>  
          {/* right panel */}
            <div>
              
            </div>
        </div>

      </main>

    </div>
    </>
  )

}
export default Generate
