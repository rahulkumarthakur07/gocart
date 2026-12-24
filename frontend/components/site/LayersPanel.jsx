'use client'
import { useState } from "react"
import { ChevronRightIcon, EyeOffIcon } from "lucide-react"

// The elements of a section as a tree. The same `drag` as on the canvas moves them.
const nameOf = (node, page, builder) => {
    const own = node.type === 'component' ? page.components?.[node.props?.component]?.name : null
    return own || builder.nodes[node.type]?.label || node.type
}

const Layer = ({ node, page, builder, picked, onPick, drag, over, level }) => {
    const [closed, setClosed] = useState(false)
    const holds = Boolean(builder.nodes[node.type]?.holds)
    const words = node.props?.text
    const place = over?.id === node.id ? over.place : null
    return (
        <li>
            <div
                draggable
                onDragStart={(event) => { event.stopPropagation(); drag.start(event, node.id) }}
                onDragOver={(event) => { event.stopPropagation(); drag.over(event, node.id, holds) }}
                onDrop={(event) => { event.preventDefault(); event.stopPropagation(); drag.drop() }}
                onDragEnd={drag.end}
                className={`flex items-center rounded-lg border-y-2 ${place === 'before' ? 'border-t-green-500' : 'border-t-transparent'} ${place === 'after' ? 'border-b-green-500' : 'border-b-transparent'} ${place === 'inside' ? 'bg-green-100' : picked === node.id ? 'bg-green-50 text-green-700' : 'text-slate-700 hover:bg-slate-50'}`}
                style={{ paddingLeft: level * 12 }}
            >
                {holds && node.children?.length > 0
                    ? <button type="button" aria-label={closed ? 'Open' : 'Close'} aria-expanded={!closed} onClick={() => setClosed(!closed)} className="p-1 text-slate-400"><ChevronRightIcon size={14} className={closed ? '' : 'rotate-90'} /></button>
                    : <span className="w-[22px]" />}
                <button type="button" data-layer={node.id} aria-pressed={picked === node.id} onClick={() => onPick(node.id)} className="flex min-w-0 flex-1 items-center gap-2 py-1 pr-2 text-left">
                    <span className="shrink-0">{nameOf(node, page, builder)}</span>
                    {words && <span className="truncate text-xs text-slate-400">{words}</span>}
                    {[node.style, node.tablet, node.mobile].some((look) => look?.hide === 'yes') && <EyeOffIcon size={12} aria-label="Hidden on a screen" className="shrink-0 text-slate-400" />}
                </button>
            </div>
            {!closed && node.children?.length > 0 && <Layers {...{ page, builder, picked, onPick, drag, over }} nodes={node.children} level={level + 1} />}
        </li>
    )
}

const Layers = ({ nodes, level = 0, ...props }) => <ul>{nodes.map((node) => <Layer key={node.id} node={node} level={level} {...props} />)}</ul>

export default Layers
