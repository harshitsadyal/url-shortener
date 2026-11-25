import React from 'react';

export const LogoIcon = ({ size = 20, color = 'currentColor', className = '' }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={{ display: 'block' }}
    >
        {/* Top arrow pointing right */}
        <path
            d="M 4 6.5 H 19 M 15 3.5 L 19.5 6.5 L 15 9.5"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        {/* Right vertical connecting line */}
        <path
            d="M 19.5 6.5 V 17.5"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        {/* Bottom arrow pointing left */}
        <path
            d="M 19.5 17.5 H 4.5 M 8.5 14.5 L 4.5 17.5 L 8.5 20.5"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);
