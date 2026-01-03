import React from 'react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <div
            onClick={toggleTheme}
            className={`
                relative w-16 h-8 rounded-full cursor-pointer transition-colors duration-300 ease-in-out border
                flex items-center justify-between px-1.5
                ${theme === 'dark'
                    ? 'bg-slate-800 border-slate-700'
                    : 'bg-slate-50 border-slate-200'
                }
            `}
            role="button"
            tabIndex={0}
            aria-label="Toggle Dark Mode"
        >
            {/* Track Icons (Background) */}
            <svg
                className={`w-4 h-4 z-0 transition-colors duration-300 ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
            </svg>
            <svg
                className={`w-4 h-4 z-0 transition-colors duration-300 ${theme === 'dark' ? 'text-white' : 'text-slate-300'}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
            </svg>

            {/* Thumb with Icon */}
            <div
                className={`
                    absolute top-0.5 left-0.5 w-[26px] h-[26px] bg-blue-500 rounded-full shadow-md z-10
                    flex items-center justify-center text-white
                    transition-transform duration-300 cubic-bezier(0.4, 0.0, 0.2, 1)
                    ${theme === 'dark' ? 'translate-x-[32px]' : 'translate-x-0'}
                `}
            >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {theme === 'dark' ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
                    ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
                    )}
                </svg>
            </div>
        </div>
    );
};
