'use client'
import Banner from "@/components/Banner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function PublicLayout({ children }) {

    return (
        // A store with its own page (components/site/StoreSite.jsx) has its own header and footer.
        <div className="group/page">
            <div className="group-has-data-store-site/page:hidden">
                <Banner />
                <Navbar />
            </div>
            {children}
            <div className="group-has-data-store-site/page:hidden">
                <Footer />
            </div>
        </div>
    );
}
