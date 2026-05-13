import { creatorStyles } from "../assets/assets"

interface Props {
    value: string | null
    onChange: (id: string | null, content: string | null) => void
}

const CreatorStyleSelector = ({ value, onChange }: Props) => {
    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">
                Creator Style <span className="text-xs text-zinc-400">(Optional)</span>
            </label>
            <div className="flex flex-wrap gap-2">
                {creatorStyles.map((style: any) => (
                    <button
                        key={style.id}
                        type="button"
                        onClick={() => {
                            if (value === style.id) {
                                onChange(null, null) // deselect
                            } else {
                                onChange(style.id, style.content)
                            }
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition border
                            ${value === style.id
                                ? 'bg-pink-600 border-pink-600 text-white'
                                : 'bg-white/8 border-white/12 text-zinc-300 hover:bg-white/12'
                            }`}
                    >
                        <span>{style.emoji}</span>
                        <span>{style.name}</span>
                    </button>
                ))}
            </div>
            {value && (
                <p className="text-xs text-zinc-400">
                    Generation will follow {creatorStyles.find(s => s.id === value)?.name}'s visual style
                </p>
            )}
        </div>
    )
}

export default CreatorStyleSelector