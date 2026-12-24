'use client'
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ZoomInIcon, ZoomOutIcon } from "lucide-react"
import toast from "react-hot-toast"
import { MAX_BYTES, TOO_LARGE } from "@/lib/upload"

const MAX_EDGE = 1600
const MAX_ZOOM = 4
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// A small copy is enough to see whether anything shows through.
function isTransparent(image) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 100
    const context = canvas.getContext('2d')
    context.drawImage(image, 0, 0, 100, 100)
    return context.getImageData(0, 0, 100, 100).data.some((value, index) => index % 4 === 3 && value < 250)
}

const toBlob = (canvas, type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.95))

// Draws the frame as a new file. A transparent picture stays transparent; any other gets a
// white background, which shows where the picture does not fill the frame.
async function cropFile(image, box, file, aspect) {
    const type = isTransparent(image) ? 'image/png' : 'image/jpeg'
    // As many pixels as the picture has inside the frame, up to what the server keeps. `edge` is
    // the width.
    let edge = Math.round(clamp(image.naturalWidth / box.width, 1, MAX_EDGE))
    for (;;) {
        const canvas = document.createElement('canvas')
        const height = Math.max(1, Math.round(edge / aspect))
        canvas.width = edge
        canvas.height = height
        const context = canvas.getContext('2d')
        if (type === 'image/jpeg') {
            context.fillStyle = '#ffffff'
            context.fillRect(0, 0, edge, height)
        }
        context.imageSmoothingQuality = 'high'
        context.drawImage(image, (0.5 + box.x - box.width / 2) * edge, (0.5 + box.y - box.height / 2) * height, box.width * edge, box.height * height)
        const blob = await toBlob(canvas, type)
        if (!blob) throw new Error('This image could not be cropped')
        if (blob.size <= MAX_BYTES) return new File([blob], file.name, { type })
        edge = Math.round(edge * 0.75)
    }
}

// All positions are in parts of the frame's width and height, so the frame and the preview
// share them. zoom 1 fills the frame. `ratio` compares the picture's shape with the frame's.
const Cropper = ({ file, src, title, round, aspect, onDone }) => {
    const dialog = useRef(null)
    const image = useRef(null)
    const drag = useRef(null)
    const [ratio, setRatio] = useState(null)
    const [zoom, setZoom] = useState(1)
    const [center, setCenter] = useState({ x: 0, y: 0 })
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        const opener = document.activeElement
        if (!dialog.current.open) dialog.current.showModal()
        return () => opener?.focus?.()
    }, [])

    // Zoomed out all the way, all of it fits.
    const minZoom = ratio ? Math.min(ratio, 1 / ratio) : 1
    const width = (ratio > 1 ? ratio : 1) * zoom
    const height = (ratio > 1 ? 1 : 1 / (ratio || 1)) * zoom
    const reach = (size) => Math.max(0, (size - 1) / 2)
    const box = {
        width,
        height,
        x: clamp(center.x, -reach(width), reach(width)),
        y: clamp(center.y, -reach(height), reach(height)),
    }

    const zoomTo = (value) => {
        const next = clamp(value, minZoom, MAX_ZOOM)
        // Keeps what is in the middle of the frame there.
        setCenter({ x: box.x * next / zoom, y: box.y * next / zoom })
        setZoom(next)
    }
    const moveBy = (x, y) => setCenter({ x: box.x + x, y: box.y + y })

    const onPointerDown = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { x: e.clientX, y: e.clientY, box, width: e.currentTarget.clientWidth, height: e.currentTarget.clientHeight }
    }
    const onPointerMove = (e) => {
        if (!drag.current) return
        const { x, y, box: start, width, height } = drag.current
        setCenter({ x: start.x + (e.clientX - x) / width, y: start.y + (e.clientY - y) / height })
    }
    const onPointerEnd = () => { drag.current = null }

    const onFrameKey = (e) => {
        const move = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key]
        if (move) moveBy(...move)
        else if (e.key === '+' || e.key === '=') zoomTo(zoom + 0.1)
        else if (e.key === '-') zoomTo(zoom - 0.1)
        else return
        e.preventDefault()
    }

    const apply = async () => {
        setSaving(true)
        try {
            onDone(await cropFile(image.current, box, file, aspect))
        } catch (error) {
            toast.error(error.message)
            setSaving(false)
        }
    }

    const onError = () => {
        toast.error('This image could not be opened')
        onDone(null)
    }

    const style = {
        width: `${width * 100}%`,
        height: `${height * 100}%`,
        left: `${(0.5 + box.x - width / 2) * 100}%`,
        top: `${(0.5 + box.y - height / 2) * 100}%`,
    }

    // Escape must close the cropper only, not the sidebar under it.
    return createPortal(
        <dialog ref={dialog} aria-label={title} onCancel={(e) => { e.preventDefault(); if (!saving) onDone(null) }} onKeyDown={(e) => e.stopPropagation()} className="m-auto w-full max-w-sm rounded-xl bg-white p-5 text-sm text-slate-500 shadow-lg backdrop:bg-slate-900/20">
            <h2 className="text-lg font-medium text-slate-800">{title}</h2>
            <p className="mt-0.5">Drag to move it. Zoom out to fit all of it.</p>

            <div
                tabIndex={0}
                role="group"
                aria-label="Picture. Move it with the arrow keys, zoom with plus and minus."
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
                onKeyDown={onFrameKey}
                className="relative mx-auto mt-4 w-full max-w-72 cursor-move touch-none select-none overflow-hidden rounded-lg border border-slate-200 bg-slate-100 outline-none focus-visible:border-green-400"
                style={{ aspectRatio: aspect }}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={image} src={src} alt="" draggable={false} onError={onError} onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight / aspect)} className={`absolute max-w-none ${ratio ? '' : 'invisible'}`} style={style} />
            </div>

            <div className="mt-4 flex items-center gap-3">
                <ZoomOutIcon size={16} className="shrink-0" />
                <input type="range" aria-label="Zoom" min={minZoom} max={MAX_ZOOM} step="0.01" value={zoom} onChange={(e) => zoomTo(Number(e.target.value))} className="w-full accent-green-600" />
                <ZoomInIcon size={16} className="shrink-0" />
            </div>

            <div className="mt-4 flex items-center gap-3">
                <div className={`relative h-14 shrink-0 overflow-hidden border border-slate-200 bg-slate-100 ${round ? 'rounded-full' : 'rounded-lg'}`} style={{ aspectRatio: aspect }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="Preview" className={`absolute max-w-none ${ratio ? '' : 'invisible'}`} style={style} />
                </div>
                <p>How it looks in small</p>
            </div>

            <div className="mt-5 flex justify-end gap-3">
                <button type="button" onClick={() => onDone(null)} disabled={saving} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">Cancel</button>
                <button type="button" onClick={apply} disabled={!ratio || saving} className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60">Apply</button>
            </div>
        </dialog>,
        document.body,
    )
}

// const [cropper, crop] = useImageCropper(). Render `cropper` once. crop(file, { title,
// round, aspect }) resolves to the cropped file, or to null if the person cancels.
export function useImageCropper() {
    const [job, setJob] = useState(null)

    const crop = (file, options) => new Promise((resolve) => {
        if (!file) return resolve(null)
        if (file.size > MAX_BYTES) {
            toast.error(TOO_LARGE)
            return resolve(null)
        }
        setJob({ file, src: URL.createObjectURL(file), ...options, resolve })
    })

    const onDone = (result) => {
        URL.revokeObjectURL(job.src)
        setJob(null)
        job.resolve(result)
    }

    return [job && <Cropper key={job.src} file={job.file} src={job.src} title={job.title || 'Crop image'} round={job.round} aspect={job.aspect || 1} onDone={onDone} />, crop]
}
