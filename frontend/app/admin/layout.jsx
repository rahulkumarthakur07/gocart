import AdminLayout from "@/components/admin/AdminLayout";

export const metadata = {
    title: "Yetiwize - Admin",
    description: "Yetiwize - Admin",
};

export default function RootAdminLayout({ children }) {

    return (
        <>
            <AdminLayout>
                {children}
            </AdminLayout>
        </>
    );
}
