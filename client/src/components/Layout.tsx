import Sidebar from './Sidebar';

const Layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="min-h-screen text-foreground flex">
            <Sidebar />
            <main className="flex-1 ml-64 p-8 relative overflow-x-hidden">
                {/* Global Background Glow */}
                <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />

                <div className="relative z-10 max-w-7xl mx-auto animate-fade-in-up">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
