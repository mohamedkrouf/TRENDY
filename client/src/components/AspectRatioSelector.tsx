import { RectangleHorizontal, RectangleVertical, Square } from "lucide-react"
import { aspectRatios, type AspectRatio } from "../assets/assets"


const AspectRatioSelector = ({value, onChange} : {value: AspectRatio; onChange: (ratio: AspectRatio) => void}) => {
    /* to link every ratio to a map and the ratios are imported in the top */    
    const iconMap = {
        '16:9': <RectangleHorizontal className="size-6"/>,
        '1:1': <Square className="size-6"/>,
        '9:16': <RectangleVertical className="size-6"/>
    } as Record<AspectRatio, React.ReactNode>
    
  return (
    <div className="space-y-3 dark">
        <label className="block text-sm font-medium text-zinc-200">
            Aspect Ratio
        </label>
        <div className="flex flex-wrap gap-2">
            {aspectRatios.map((ratio) => {
                const selected = value === ratio
                
                return (
                <button key={ratio} type="button" onClick={() => onChange(ratio)} className={`flex items-center gap-2 px-5 py-2.5 text-sm rounded-md border transition border-white/10 ${selected ? 'bg-pink-500/20 border-pink-500' : 'bg-white/8 border-white/12'} transition-colors`}>
                    {iconMap[ratio]}
                    <span className="text-sm text-zinc-200 tracking-widest">{ratio}</span>
                </button>
            )})}

        </div>
           
        

    </div>
    )
}

export default AspectRatioSelector