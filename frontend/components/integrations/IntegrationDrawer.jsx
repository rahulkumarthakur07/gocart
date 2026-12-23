'use client'
import Drawer from "@/components/dashboard/Drawer"

const IntegrationDrawer = ({ title, onClose, children }) => (
    <Drawer title={title} onClose={onClose}>{children}</Drawer>
)

export default IntegrationDrawer
