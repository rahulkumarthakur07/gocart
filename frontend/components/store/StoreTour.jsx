'use client'
import { useEffect } from "react"
import { driver } from "driver.js"
import "driver.js/dist/driver.css"
import { getStoredUser } from "@/lib/auth-client"
import { useNavigate } from "@/lib/navigation"
import { CREATED, endTour, markTourSeen, savedTour, saveTour } from "@/lib/tour"

const menu = (href) => `nav a[href="${href}"]`
const DRAWER = 'aside[role="dialog"]'
const inDrawer = (name) => `${DRAWER} label:has([name="${name}"])`

// path       the page the step is on. Leaving it another way than the step expects ends the tour.
// target     what lights up. Without one the text is in the middle of the page.
// on         'phone' or 'desktop': only there. The menu is closed on a phone, so those steps
//            have no target in it (menu: true).
// next       the text of the button to go on, or none if the step waits for something.
// go, click  what that button does: open a page or press the target. until says when that, or
//            the vendor doing it, worked. Without them it just goes to the next step.
// created    waits until a 'category' or 'product' is added.
// skip       [text, id of the step to go to, or 'close']
// locked     what lights up cannot be pressed: the button goes somewhere else.
// form       the step is in the sidebar with this step's button: closed without saving, the
//            tour goes back there.
const drawerOpen = () => Boolean(document.querySelector(DRAWER))
const steps = [
    { id: 'welcome', path: '/store', title: ({ store }) => `Welcome to ${store.name}`, text: 'Let us show you around. Then we add your first category and your first product together.', next: 'Show me around', skip: ['Not now', 'close'] },
    { id: 'menu', path: '/store', on: 'phone', target: '[data-tour="menu"]', side: 'top', title: 'Your menu', text: 'The pages you use most are down here. The rest are under More: offers, the look of your store, staff and so on.' },
    { id: 'my-store', path: '/store', on: 'desktop', target: menu('/store/settings'), title: 'Storefront', text: 'Your logo, contact details and location, and under Template how your store page looks.' },
    { id: 'orders', path: '/store', on: 'desktop', target: menu('/store/orders'), title: 'Orders', text: 'New orders arrive here, with shipping and returns beside them. Click one to see it, ship it or mark it as paid.' },
    { id: 'offers', path: '/store', on: 'desktop', target: menu('/store/offers'), title: 'Marketing', text: 'Give a discount on one product or on your whole store, and make links that count who opens them.' },
    { id: 'todo', path: '/store', target: '[data-tour="todo"]', title: 'What needs you today', text: 'New orders, low stock and reviews without a reply are counted here. Click one to open it.' },
    { id: 'to-categories', path: '/store', menu: true, locked: true, target: menu('/store/manage-product'), title: 'Your first category', text: 'Categories group your products, such as Shoes or Lamps. They are a tab under Products. Let us add one.', next: 'Open Categories', go: '/store/categories', until: () => window.location.pathname === '/store/categories' },
    { id: 'add-category', path: '/store/categories', target: '[data-tour="add-category"]', title: 'Add a category', text: 'This button opens the form.', next: 'Open the form', click: true, until: drawerOpen, skip: ['Skip', 'to-products'] },
    { id: 'category-form', path: '/store/categories', form: 'add-category', target: DRAWER, side: 'left', title: 'Name your category', text: 'Type a name. An image is optional. Then press Add category.', created: 'category' },
    { id: 'to-products', path: '/store/categories', menu: true, target: menu('/store/manage-product'), title: ({ made }) => made.category ? `${made.category} is ready` : 'Your first product', text: ({ made }) => made.category ? 'Now add a product to put in it.' : 'Now the product itself.', next: 'Open Products', go: '/store/manage-product', until: () => window.location.pathname === '/store/manage-product' },
    { id: 'add-product', path: '/store/manage-product', target: '[data-tour="add-product"]', title: 'Add a product', text: 'This button opens the form.', next: 'Open the form', click: true, until: drawerOpen, skip: ['Skip', 'done'] },
    { id: 'product-name', path: '/store/manage-product', form: 'add-product', focus: true, target: inDrawer('name'), side: 'left', title: 'Name it', text: 'Say what it is, such as Wooden desk lamp. Shoppers search for this.' },
    { id: 'product-category', path: '/store/manage-product', form: 'add-product', focus: true, target: inDrawer('category'), side: 'left', title: 'Pick the category', text: ({ made }) => made.category ? `Choose ${made.category}, which you just made.` : 'Your own categories are at the top of the list.' },
    { id: 'product-price', path: '/store/manage-product', form: 'add-product', target: `${DRAWER} div:has(> label > [name="mrp"])`, side: 'left', title: 'Set the price', text: 'MRP is the normal price. Price is what shoppers pay, so it can be lower but not higher.' },
    { id: 'product-form', path: '/store/manage-product', form: 'add-product', target: DRAWER, side: 'left', title: 'Finish your product', text: 'Write a description and add photos under Images. Under Inventory, say how many you have, or it shows as sold out. Then press Add Product.', created: 'product' },
    { id: 'done', path: '/store/manage-product', title: ({ made }) => made.product ? 'Your first product is in' : 'That was the tour', text: ({ made }) => made.product ? `${made.product} is in your store. Have a look at your store page, or add more products.` : 'You can take it again from Storefront.', next: 'Finish', skip: ['See my store', 'store'] },
]
const at = (id) => steps.findIndex((step) => step.id === id)

const StoreTour = ({ from }) => {
    const navigate = useNavigate()

    useEffect(() => {
        const store = getStoredUser()?.store
        const saved = savedTour() || {}
        // Without a store, or started by someone else who used this tab before.
        if (!store || (saved.store && saved.store !== store.id)) return endTour()

        const phone = window.matchMedia('(max-width: 767px)').matches
        const made = saved.made || {}
        const guide = driver({
            allowClose: false,
            animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            overlayColor: '#0f172a',
            overlayOpacity: 0.45,
            stagePadding: 6,
            stageRadius: 12,
            popoverClass: 'store-tour',
            // The window to crop a picture opens outside of what is lit.
            allowedElements: 'dialog',
        })
        let index = 0
        // Whether the step's page is open yet, and whether its text is on the screen.
        let arrived = false
        let shown = false

        const textOf = (value) => typeof value === 'function' ? value({ store, made }) : value
        const close = () => {
            markTourSeen(store.id)
            endTour()
        }
        const show = (next) => {
            index = next
            while (steps[index].on && steps[index].on !== (phone ? 'phone' : 'desktop')) index++
            arrived = shown = false
            saveTour({ step: steps[index].id, store: store.id, made })
        }
        const goOn = () => index === steps.length - 1 ? close() : show(index + 1)

        const draw = (step) => {
            const target = phone && step.menu ? undefined : step.target
            const title = textOf(step.title)
            const text = textOf(step.text)
            // The whole sidebar covers a phone, so there it stays free.
            if (phone && step.target === DRAWER) return guide.destroy()
            guide.highlight({
                element: target,
                disableActiveInteraction: Boolean(step.locked),
                focus: step.focus ? 'element' : 'popover',
                popover: {
                    // As plain text below: driver.js would read these as HTML, and they have
                    // names in them that people typed.
                    title: 'Tour',
                    description: 'Tour',
                    side: step.side || (target?.startsWith('nav') ? 'right' : 'bottom'),
                    align: step.target === DRAWER ? 'center' : 'start',
                    showButtons: [...(step.created ? [] : ['next']), ...(step.skip ? ['previous'] : []), 'close'],
                    nextBtnText: step.next || 'Next',
                    prevBtnText: step.skip?.[0],
                    closeBtnLabel: 'Close the tour',
                    onPopoverRender: (popover) => {
                        popover.title.textContent = title
                        popover.description.textContent = text
                    },
                    onNextClick: () => {
                        if (step.go) navigate(step.go)
                        else if (step.click) document.querySelector(step.target)?.click()
                        else goOn()
                    },
                    onPrevClick: () => {
                        const [, to] = step.skip
                        if (to === 'store') window.open(`/b/${store.username}`, '_blank', 'noopener')
                        if (to === 'store' || to === 'close') return close()
                        show(at(to))
                    },
                    onCloseClick: close,
                },
            })
        }

        // Pages load and sidebars open in their own time, so look again and again.
        const look = () => {
            const step = steps[index]
            if (step.until?.()) return goOn()
            if (window.location.pathname !== step.path) {
                // "Back", or a link outside of the tour.
                if (arrived) endTour()
                return
            }
            arrived = true
            if (step.form && !drawerOpen()) return show(at(step.form))
            if (shown || (step.target && !(phone && step.menu) && !document.querySelector(step.target))) return
            shown = true
            draw(step)
        }
        const onCreated = ({ detail: { kind, name } }) => {
            made[kind] = name
            // Saved with Enter before the last step of the form.
            const waiting = steps.findIndex((step) => step.created === kind)
            if (steps[index].form && steps[index].form === steps[waiting].form) show(waiting + 1)
        }
        const onKey = (event) => {
            // In a form Escape closes the sidebar.
            if (event.key === 'Escape' && !steps[index].form && !document.querySelector('dialog[open]')) close()
        }

        show(Math.max(0, at(saved.step || from)))
        look()
        const timer = setInterval(look, 150)
        window.addEventListener(CREATED, onCreated)
        document.addEventListener('keydown', onKey)
        return () => {
            clearInterval(timer)
            window.removeEventListener(CREATED, onCreated)
            document.removeEventListener('keydown', onKey)
            guide.destroy()
        }
        // navigate only changes with the router.
    }, [from, navigate])

    return null
}

export default StoreTour
