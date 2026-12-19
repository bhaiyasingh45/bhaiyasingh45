type P = { size?: number };

export const GitHubIcon = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);

export const LinkedInIcon = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
);

export const HuggingFaceIcon = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10.5" fill="#FFD21E" />
    <circle cx="8.6" cy="9.8" r="1.5" fill="#3a3b45" />
    <circle cx="15.4" cy="9.8" r="1.5" fill="#3a3b45" />
    <path d="M7.4 13.6c.6 2.4 2.5 3.8 4.6 3.8s4-1.4 4.6-3.8" fill="none" stroke="#3a3b45" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const YouTubeIcon = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
  </svg>
);

export const MediumIcon = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <ellipse cx="6.8" cy="12" rx="6.8" ry="6.9" /><ellipse cx="17.6" cy="12" rx="3.4" ry="6.5" /><ellipse cx="22.6" cy="12" rx="1.2" ry="5.8" />
  </svg>
);

// Line icons share one stroke style so they read as a single family.
const Line = ({ size = 18, children }: P & { children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

export const EyeIcon = (p: P) => <Line {...p}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></Line>;
export const HeartIcon = (p: P) => <Line {...p}><path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 1 0-7.4 7.4L12 21.8l8.8-8.8a5.2 5.2 0 0 0 0-7.4Z" /></Line>;
export const UsersIcon = (p: P) => <Line {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.4 3.3-5.5 6.5-5.5s5.9 2.1 6.5 5.5" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.7c2 .6 3.3 2.5 3.6 5.3" /></Line>;
export const SearchIcon = (p: P) => <Line {...p}><circle cx="11" cy="11" r="7" /><path d="m20.5 20.5-4.5-4.5" /></Line>;
export const SunIcon = (p: P) => <Line {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Line>;
export const MoonIcon = (p: P) => <Line {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></Line>;
export const MenuIcon = (p: P) => <Line {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Line>;
export const CloseIcon = (p: P) => <Line {...p}><path d="M6 6l12 12M18 6 6 18" /></Line>;
export const PlayIcon = ({ size = 18 }: P) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>;
export const ArrowUpRightIcon = (p: P) => <Line {...p}><path d="M7 17 17 7M8 7h9v9" /></Line>;
export const ArrowRightIcon = (p: P) => <Line {...p}><path d="M4 12h16M14 6l6 6-6 6" /></Line>;
export const TerminalIcon = (p: P) => <Line {...p}><rect x="2.5" y="4" width="19" height="16" rx="3" /><path d="m7 9 3 3-3 3M12.5 15H17" /></Line>;
export const CommandIcon = (p: P) => <Line {...p}><path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6Z" /></Line>;
export const BadgeIcon = (p: P) => <Line {...p}><circle cx="12" cy="9" r="6" /><path d="m8.5 14.2-1.5 7.3 5-2.6 5 2.6-1.5-7.3" /><path d="m9.8 9 1.5 1.5 3-3" /></Line>;
export const FlaskIcon = (p: P) => <Line {...p}><path d="M9 3h6M10 3v6.2L4.6 18.4A1.8 1.8 0 0 0 6.2 21h11.6a1.8 1.8 0 0 0 1.6-2.6L14 9.2V3" /><path d="M7.5 15h9" /></Line>;
export const CodeIcon = (p: P) => <Line {...p}><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16" /></Line>;
export const PinIcon = (p: P) => <Line {...p}><path d="M12 21s7-6.1 7-11.5a7 7 0 1 0-14 0C5 14.9 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></Line>;
export const BriefcaseIcon = (p: P) => <Line {...p}><rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18" /></Line>;
export const SparkIcon = (p: P) => <Line {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5" /></Line>;

// Topic glyphs used for generated project covers and focus cards.
export const WaveIcon = (p: P) => <Line {...p}><path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 10.5v3M21 12h0" /></Line>;
export const ChatIcon = (p: P) => <Line {...p}><path d="M4 5.5h11a2 2 0 0 1 2 2V13a2 2 0 0 1-2 2H9l-4 3.5V15H4a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2Z" /><path d="M19 9.5h1a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-1v3l-3.5-3H11" /></Line>;
export const GraphIcon = (p: P) => <Line {...p}><circle cx="5" cy="6" r="2.5" /><circle cx="19" cy="6" r="2.5" /><circle cx="12" cy="18" r="2.5" /><path d="M7.5 6h9M6.3 8.2l4.4 7.6M17.7 8.2l-4.4 7.6" /></Line>;
export const DatabaseIcon = (p: P) => <Line {...p}><ellipse cx="12" cy="5.5" rx="8" ry="3" /><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" /></Line>;
export const LayersIcon = (p: P) => <Line {...p}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></Line>;
export const DocIcon = (p: P) => <Line {...p}><path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8l-5-5Z" /><path d="M14 3v5h5M8.5 13h7M8.5 17h5" /></Line>;
export const BrainIcon = (p: P) => <Line {...p}><path d="M9.5 4.5A3 3 0 0 0 4 6.3a3.2 3.2 0 0 0-1.5 5.4A3.3 3.3 0 0 0 5 17.4a3 3 0 0 0 4.5 2.1V4.5Z" /><path d="M14.5 4.5A3 3 0 0 1 20 6.3a3.2 3.2 0 0 1 1.5 5.4 3.3 3.3 0 0 1-2.5 5.7 3 3 0 0 1-4.5 2.1V4.5Z" /></Line>;
