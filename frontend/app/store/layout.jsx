import StoreLayout from "@/components/store/StoreLayout";

export const metadata = {
    title: "Yetiwize - Store Dashboard",
    description: "Yetiwize - Store Dashboard",
};

export default function RootAdminLayout({ children }) {

    return (
        <>
            <StoreLayout>
                {children}
            </StoreLayout>
        </>
    );
}
