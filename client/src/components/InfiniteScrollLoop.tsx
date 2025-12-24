import { useRef, useEffect, useState } from "react";

interface InfiniteScrollLoopProps {
    children: React.ReactNode;
    speed?: number; // Duration in seconds
    direction?: "left" | "right";
    pauseOnHover?: boolean;
}

const InfiniteScrollLoop = ({
    children,
    speed = 20,
    direction = "left",
    pauseOnHover = true
}: InfiniteScrollLoopProps) => {
    return (
        <div className="overflow-hidden relative w-full group">
            {/* Gradient Masks */}
            <div className="absolute top-0 left-0 w-24 h-full bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
            <div className="absolute top-0 right-0 w-24 h-full bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

            <div
                className={`flex gap-16 w-max ${pauseOnHover ? 'group-hover:[animation-play-state:paused]' : ''}`}
                style={{
                    animation: `scroll${direction === 'left' ? 'Left' : 'Right'} ${speed}s linear infinite`,
                }}
            >
                <div className="flex gap-16 items-center flex-shrink-0">
                    {children}
                </div>
                <div className="flex gap-16 items-center flex-shrink-0">
                    {children}
                </div>
            </div>

            <style>{`
                @keyframes scrollLeft {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                @keyframes scrollRight {
                    0% { transform: translateX(-50%); }
                    100% { transform: translateX(0); }
                }
            `}</style>
        </div>
    );
};

export default InfiniteScrollLoop;
