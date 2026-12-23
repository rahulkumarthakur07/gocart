// The cloth of a store with the Loom theme: a pattern woven from its name. The same name always
// gives the same cloth, on the server and in the browser.

// cloth: large surfaces, with white text. accent: buttons, with white text. thread and pale: the
// light yarns, with cloth-colored text. paper: behind everything.
const cloths = {
    pine: { cloth: '#12382f', accent: '#c22c45', thread: '#f2b134', pale: '#d3e4de', paper: '#f5f8f6' },
    indigo: { cloth: '#1c2a66', accent: '#c4400f', thread: '#f6c453', pale: '#d6dff3', paper: '#f5f7fc' },
    plum: { cloth: '#47183a', accent: '#c93a26', thread: '#f4b266', pale: '#efdbe5', paper: '#fbf7f9' },
    soot: { cloth: '#25282d', accent: '#2457c5', thread: '#e8cb4c', pale: '#dde2e6', paper: '#f6f7f8' },
}

// Numbers from 0 up to `below`, always the same ones for the same text (FNV-1a, then xorshift).
function dice(text) {
    let state = 2166136261
    for (const char of text) state = Math.imul(state ^ char.codePointAt(0), 16777619) >>> 0
    state ||= 1
    return (below) => {
        state ^= state << 13
        state ^= state >>> 17
        state ^= state << 5
        state >>>= 0
        return state % below
    }
}

const HALF = 12

// One repeat of the cloth as an SVG address: a stepped diamond, mirrored left to right and top to
// bottom, the way a loom repeats its threads. Built from numbers and colors only.
function weave(name, colors) {
    const roll = dice(name)
    const yarns = [colors.accent, colors.thread, colors.pale]
    const first = roll(3)
    const turn = 1 + roll(2)
    const [main, second, third] = [0, 1, 2].map((step) => yarns[(first + step * turn) % 3])
    // A diamond in the middle: rings of yarn, with a ring of cloth after each so that it stays calm.
    const rings = [main]
    while (rings.length < HALF * 2) {
        const yarn = [main, second, third][roll(3)]
        rings.push(...Array(1 + roll(2)).fill(colors.cloth), ...Array(1 + roll(3)).fill(yarn))
    }
    // Where four diamonds meet: a small one, a cross or a stepped square.
    const reach = 3 + roll(3)
    const shape = roll(3)
    const cornerYarn = second === rings[HALF] ? third : second
    const colorAt = (x, y) => {
        const [a, b] = [HALF - 1 - x, HALF - 1 - y]
        const far = [a + b, Math.min(a, b) * 2 + Math.max(a, b) / 2, Math.max(a, b)][shape]
        if (far <= reach) return far > reach - 1 ? colors.cloth : Math.floor(far) % 2 ? main : cornerYarn
        return rings[x + y]
    }

    const size = HALF * 2
    const from = (index) => index < HALF ? HALF - 1 - index : index - HALF
    // One path for each color. One unit is one stitch.
    const paths = new Map()
    for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size;) {
            const color = colorAt(from(x), from(y))
            let width = 1
            while (x + width < size && colorAt(from(x + width), from(y)) === color) width += 1
            if (color !== colors.cloth) paths.set(color, `${paths.get(color) || ''}M${x} ${y}h${width}v1h-${width}z`)
            x += width
        }
    }
    const stitches = [...paths].map(([color, d]) => `<path fill='${color}' d='${d}'/>`).join('')
    // Thin gaps between the threads, so that it reads as cloth and not as pixels.
    const gaps = Array.from({ length: size }, (_, index) => `M0 ${index + 0.94}h${size}M${index + 0.94} 0v${size}`).join('')
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size * 6}' height='${size * 6}' viewBox='0 0 ${size} ${size}'><g shape-rendering='crispEdges'><path fill='${colors.cloth}' d='M0 0h${size}v${size}H0z'/>${stitches}</g><path d='${gaps}' stroke='${colors.cloth}' stroke-opacity='.3' stroke-width='.12'/></svg>`
    return `url("data:image/svg+xml,${svg.replace(/[#<>]/g, encodeURIComponent)}")`
}

// The variables that globals.css and the theme read.
export function clothStyle(name, color) {
    const colors = cloths[color] || cloths.pine
    return {
        ...Object.fromEntries(Object.entries(colors).map(([key, value]) => [`--loom-${key}`, value])),
        '--loom-weave': weave(name, colors),
    }
}
