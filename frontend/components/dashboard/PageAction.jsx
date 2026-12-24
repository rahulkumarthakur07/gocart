'use client'
import { createContext, useContext } from "react"
import { createPortal } from "react-dom"

// The place beside the page title, from DashboardShell.
export const ActionSlot = createContext(null)

// Puts the main button of a page beside its title, where the eye lands first.
const PageAction = ({ children }) => {
    const slot = useContext(ActionSlot)
    return slot && children ? createPortal(children, slot) : null
}

export default PageAction
