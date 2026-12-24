import { DM_Sans, Inter, Lora, Montserrat, Outfit, Oswald, Playfair_Display, Poppins, Space_Grotesk } from "next/font/google"

// The fonts a store can choose: FONTS in backend/src/lib/site-design.js names them. They are
// served from this site, and a browser only gets those a page uses.
const outfit = Outfit({ subsets: ["latin"], preload: false })
const inter = Inter({ subsets: ["latin"], preload: false })
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], preload: false })
const montserrat = Montserrat({ subsets: ["latin"], preload: false })
const dmSans = DM_Sans({ subsets: ["latin"], preload: false })
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], preload: false })
const oswald = Oswald({ subsets: ["latin"], preload: false })
const lora = Lora({ subsets: ["latin"], preload: false })
const playfair = Playfair_Display({ subsets: ["latin"], preload: false })

const fonts = { outfit, inter, poppins, montserrat, 'dm-sans': dmSans, 'space-grotesk': spaceGrotesk, oswald, lora, playfair }

export const fontFamily = (name) => Object.hasOwn(fonts, name || '') ? fonts[name].style.fontFamily : undefined
