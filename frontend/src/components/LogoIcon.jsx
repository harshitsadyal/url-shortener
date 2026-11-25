import React from 'react';

export const LogoIcon = ({ size = 26, className = '' }) => (
    <svg
        viewBox="0 0 141 106"
        width={size}
        height={(size * 106) / 141}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={{ display: 'block' }}
    >
        <g strokeLinecap="round">
            {/* Top Arrow pointing right */}
            <g transform="translate(22.81 12.97)">
                <path
                    d="M1.28 0.87 C18.58 1.46, 84.58 1.35, 101.18 0.72 M-1.47 -1.12 C15.81 -1.02, 82.81 -3.08, 99.66 -2.97"
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    fill="none"
                />
                <path
                    d="M76.91 6.85 C82.96 4.69, 85.2 2.44, 98.97 -3.06 M76.61 6.52 C83.48 2.72, 91.83 0.43, 99.85 -3.76"
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    fill="none"
                />
                <path
                    d="M76.67 -10.25 C82.59 -8.87, 84.89 -7.59, 98.97 -3.06 M76.37 -10.58 C83.2 -8.68, 91.62 -5.27, 99.85 -3.76"
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    fill="none"
                />
            </g>

            {/* Right connecting line going down */}
            <g transform="translate(125.26 27.61)">
                <path
                    d="M1.59 -0.19 C1.86 10.31, -0.02 53.67, 0.41 64.05 M-0.99 -2.76 C0.26 8.15, 4.93 56.69, 5.63 67.86"
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    fill="none"
                />
            </g>

            {/* Bottom Arrow pointing left */}
            <g transform="translate(101.15 89.59)">
                <path
                    d="M2.17 2.39 C-12.35 3.32, -73.23 4.73, -88.83 4.85 M-0.1 1.23 C-14.85 1.38, -76.83 -0.2, -91.15 0.61"
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    fill="none"
                />
                <path
                    d="M-66.02 -8.25 C-72.36 -7.82, -79.21 -5.58, -92.5 -0.38 M-67.72 -8.47 C-74.76 -5.36, -81.02 -2.37, -90.67 0.02"
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    fill="none"
                />
                <path
                    d="M-65.88 8.85 C-72.21 5.19, -79.09 3.33, -92.5 -0.38 M-67.58 8.63 C-74.53 6.67, -80.83 4.58, -90.67 0.02"
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    fill="none"
                />
            </g>
        </g>
    </svg>
);
