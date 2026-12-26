import "./../../globals.css";
export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className="min-h-screen flex flex-col bg-[#f9faf7] text-gray-900">
                <div className="flex-1 pt-20">{children}</div>
            </body>
        </html>
    );
}