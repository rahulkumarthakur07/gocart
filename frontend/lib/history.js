import { useEffect, useRef, useState } from "react"

const MOST = 60
// Typing a word or dragging a slider is one step.
const PAUSE = 600

// Undo and redo for something that is held in state. `value` is what it is now and has to stay
// the same object until it changes; `restore(value)` puts an older one back.
export function useHistory(value, restore) {
    const [, redraw] = useState(0)
    const steps = useRef({ past: [], future: [], now: value, at: 0, own: true })

    useEffect(() => {
        const state = steps.current
        if (state.now === value) return
        // Loading, undo and redo are no steps.
        if (!state.own && state.now) {
            const time = Date.now()
            if (time - state.at > PAUSE || !state.past.length) state.past = [...state.past, state.now].slice(-MOST)
            state.at = time
            state.future = []
        }
        state.own = false
        state.now = value
        redraw((count) => count + 1)
    }, [value])

    const move = (from, to) => {
        const state = steps.current
        if (!state[from].length) return
        const next = state[from].at(-1)
        state[from] = state[from].slice(0, -1)
        state[to] = [...state[to], state.now]
        state.own = true
        state.at = 0
        restore(next)
    }
    const { past, future } = steps.current
    return {
        canUndo: past.length > 0, canRedo: future.length > 0,
        undo: () => move('past', 'future'), redo: () => move('future', 'past'),
        // The next change of `value` comes from loading or saving, not from the person.
        skip: () => { steps.current.own = true },
    }
}
