import { Car } from 'lucide-react';
import { createPortal } from 'react-dom';

export const Loader = () => {
    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="flex flex-col items-center gap-4">
                <div className="relative">
                    <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
                    <img src="/logo.png" alt="Loading..." className="w-24 h-24 object-contain animate-bounce relative z-10 scale-125" />
                </div>
                <div className="text-xl font-bold text-white tracking-widest animate-pulse">
                    MT GARAGE
                </div>
            </div>
        </div>,
        document.body
    );
};
