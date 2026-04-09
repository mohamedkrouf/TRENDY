import { colorSchemes } from "../assets/assets"
import { button } from "motion/react-client";

const ColorSchemeSelector = ({value, onChange} : {value: string; onChange: (color: string) => void}) => {
  return (
    <div className="space-y-3">
        <label className="block text-sm font-medium text-zinc-200">Color Scheme</label>
        {/* display the list of color schemes */}
        <div className="grid grid-cols-6 gap-3">
            {colorSchemes.map((scheme)=>(
                <button
                    key={scheme.id}
                    type="button"
                    onClick={()=>onChange(scheme.id)}
                    className={`relative rounded-lg transition-all h-10 w-10 rounded-full border-2 ${value === scheme.name && 'ring-2 ring-pink-500'}`}
                    /* added the last 4 prop to the classname */
                    title={scheme.name}
                
                >
                
                    <div className="flex h-10 rounded-lg overflow-hidden">
                        {scheme.colors.map((color, index) => (
                            <div
                                key={index} 
                                className="flex-1" 
                                style={{ backgroundColor: color }} 
                            />
                        ))}

                    </div>
                
                </button>
            ))}

        </div>
        <p className="text-xs text-zinc-400">Selected : {colorSchemes.find((s)=> s.id === value)?.name}</p>
    </div>

)
}

export default ColorSchemeSelector