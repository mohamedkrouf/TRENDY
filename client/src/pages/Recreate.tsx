import { useEffect, useRef, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { UploadIcon, LinkIcon, XIcon } from "lucide-react"
import SoftBackdrop from "../components/SoftBackdrop"
import AspectRatioSelector from "../components/AspectRatioSelector"
import StyleSelector from "../components/StyleSelector"
import ColorSchemeSelector from "../components/ColorSchemeSelector"
import CreatorStyleSelector from "../components/CreatorStyleSelector"
import PreviewPanel from "../components/PreviewPanel"
import { useAuth } from "../context/AuthContext"
import { colorSchemes, type AspectRatio, type IThumbnail, type ThumbnailStyle } from "../assets/assets"
import api from "../configs/api"
import toast from "react-hot-toast"

type InputMode = 'upload' | 'url'

const Recreate = () => {
    const { id } = useParams()
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const { isLoggedIn } = useAuth()
    const inputRef = useRef<HTMLInputElement>(null)

    const [mode, setMode] = useState<InputMode>('upload')
    const [imageBase64, setImageBase64] = useState<string | null>(null)
    const [imageMime, setImageMime] = useState<string>('image/jpeg')
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [imageUrl, setImageUrl] = useState<string>('')
    const [urlPreview, setUrlPreview] = useState<string | null>(null)
    const [editInstruction, setEditInstruction] = useState('')
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9')
    const [style, setStyle] = useState<ThumbnailStyle>('Bold & Graphic')
    const [colorSchemeId, setColorSchemeId] = useState<string>(colorSchemes[0].id)
    const [styleDropdownOpen, setStyleDropdownOpen] = useState(false)
    const [creatorStyleId, setCreatorStyleId] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const [thumbnail, setThumbnail] = useState<IThumbnail | null>(null)

    const fetchThumbnail = async () => {
        try {
            const { data } = await api.get(`/api/user/thumbnail/${id}`)
            setThumbnail(data?.thumbnail as IThumbnail)
            setLoading(!data?.thumbnail?.image_url)
            setEditInstruction(data?.thumbnail?.user_prompt || '')
            setAspectRatio(data?.thumbnail?.aspect_ratio || '16:9')
            setStyle(data?.thumbnail?.style || 'Bold & Graphic')
            setColorSchemeId(data?.thumbnail?.color_scheme || colorSchemes[0].id)
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error.message)
        }
    }

    useEffect(() => {
        if (isLoggedIn && id) fetchThumbnail()
        if (id && loading && isLoggedIn) {
            const interval = setInterval(() => fetchThumbnail(), 5000)
            return () => clearInterval(interval)
        }
    }, [id, loading, isLoggedIn])

    useEffect(() => {
        if (!id && thumbnail) setThumbnail(null)
    }, [pathname])

    const extractYoutubeThumbnail = (url: string): string | null => {
        const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
        return match ? `https://img.youtube.com/vi/${match[1]}/maxresdefault.jpg` : null
    }

    const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        setImageUrl(val)
        setUrlPreview(extractYoutubeThumbnail(val))
    }

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        if (file.size > 5 * 1024 * 1024) return toast.error('Image must be under 5MB')
        setImageMime(file.type)
        const reader = new FileReader()
        reader.onloadend = () => {
            const result = reader.result as string
            setImagePreview(result)
            setImageBase64(result.split(',')[1])
        }
        reader.readAsDataURL(file)
    }

    const handleRemove = () => {
        setImageBase64(null)
        setImagePreview(null)
        if (inputRef.current) inputRef.current.value = ''
    }

    const handleRecreate = async () => {
        if (!isLoggedIn) return navigate('/login')
        if (!editInstruction.trim()) return toast.error('Please describe what you want to change.')
        if (mode === 'upload' && !imageBase64) return toast.error('Please upload an image.')
        if (mode === 'url' && !imageUrl.trim()) return toast.error('Please enter an image URL.')

        setLoading(true)
        try {
            const resolvedImageUrl = mode === 'url'
                ? (extractYoutubeThumbnail(imageUrl) || imageUrl)
                : null

            const api_payload = {
                edit_instruction: editInstruction,
                aspect_ratio: aspectRatio,
                style,
                color_scheme: colorSchemeId,
                ...(mode === 'upload'
                    ? { image_base64: imageBase64, image_mime: imageMime }
                    : { image_url: resolvedImageUrl }
                )
            }

            const { data } = await api.post('/api/thumbnail/recreate', api_payload)
            if (data.thumbnail) {
                navigate(`/recreate/${data.thumbnail._id}`)
                toast.success(data.message)
            }
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error.message)
            setLoading(false)
        }
    }

    return (
        <>
            <SoftBackdrop />
            <div className="pt-24 min-h-screen">
                <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8">
                    <div className="grid lg:grid-cols-[400px_1fr] gap-8">
                        <div className={`space-y-6 ${id && 'pointer-events-none'}`}>
                            <div className="p-6 rounded-2xl bg-white/8 border border-white/12 shadow-xl space-y-6">
                                <div>
                                    <h2 className="text-xl font-bold text-zinc-100 mb-1">Recreate Thumbnail</h2>
                                    <p className="text-sm text-zinc-400">Upload an image or paste a URL and describe your changes</p>
                                </div>

                                {/* Mode Toggle */}
                                <div className="flex gap-2">
                                    <button onClick={() => setMode('upload')}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition ${mode === 'upload' ? 'bg-pink-600 text-white' : 'bg-white/8 border border-white/12 text-zinc-300'}`}>
                                        <UploadIcon className="size-4" /> Upload
                                    </button>
                                    <button onClick={() => setMode('url')}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition ${mode === 'url' ? 'bg-pink-600 text-white' : 'bg-white/8 border border-white/12 text-zinc-300'}`}>
                                        <LinkIcon className="size-4" /> Image URL
                                    </button>
                                </div>

                                {/* Upload */}
                                {mode === 'upload' && (
                                    !imagePreview ? (
                                        <label htmlFor="recreate-upload" className="flex flex-col items-center justify-center w-full h-32 rounded-xl border-2 border-dashed border-white/20 cursor-pointer hover:border-pink-500/50 transition">
                                            <UploadIcon className="size-8 text-zinc-500 mb-2" />
                                            <p className="text-sm text-zinc-400">Click to upload image</p>
                                            <input ref={inputRef} id="recreate-upload" type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                                        </label>
                                    ) : (
                                        <div className="relative">
                                            <img src={imagePreview} alt="preview" className="w-full rounded-xl object-cover max-h-48" />
                                            <button onClick={handleRemove} className="absolute top-2 right-2 p-1 bg-black/60 rounded-full hover:bg-red-600 transition">
                                                <XIcon className="size-4" />
                                            </button>
                                        </div>
                                    )
                                )}

                                {/* URL */}
                                {mode === 'url' && (
                                    <div className="space-y-3">
                                        <input type="url" value={imageUrl} onChange={handleUrlChange}
                                            placeholder="https://youtu.be/... or direct image URL"
                                            className="w-full px-4 py-3 rounded-lg bg-white/8 border border-white/12 text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-500" />
                                        {urlPreview && (
                                            <div className="relative">
                                                <img src={urlPreview} alt="URL preview" className="w-full rounded-xl object-cover max-h-48" onError={() => setUrlPreview(null)} />
                                                <button onClick={() => { setImageUrl(''); setUrlPreview(null) }}
                                                    className="absolute top-2 right-2 p-1 bg-black/60 rounded-full hover:bg-red-600 transition">
                                                    <XIcon className="size-4" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Edit Instruction */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-zinc-300">What do you want to change?</label>
                                    <textarea value={editInstruction} onChange={(e) => setEditInstruction(e.target.value)}
                                        rows={3} placeholder="Change text, colors, expressions, style..."
                                        className="w-full px-4 py-3 rounded-lg bg-white/6 border border-white/12 text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none" />
                                </div>

                                {/* All selectors — same as Generate */}
                                <AspectRatioSelector value={aspectRatio} onChange={setAspectRatio} />
                                <StyleSelector value={style} onChange={setStyle} isOpen={styleDropdownOpen} setIsOpen={setStyleDropdownOpen} />
                                <ColorSchemeSelector value={colorSchemeId} onChange={setColorSchemeId} />
                                

                                {!id && (
                                    <button onClick={handleRecreate} disabled={loading}
                                        className="w-full py-3.5 rounded-xl font-medium text-[15px] bg-linear-to-b from-pink-500 to-red-600 hover:from-red-700 disabled:cursor-not-allowed transition-colors">
                                        {loading ? 'Recreating...' : 'Recreate Thumbnail'}
                                    </button>
                                )}
                            </div>
                        </div>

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

export default Recreate