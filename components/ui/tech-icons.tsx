import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

/** Theme-aware tokens for the monochrome brand marks. */
const INK = 'var(--icon-ink)';
const ON_INK = 'var(--icon-ink-contrast)';

const base = (props: IconProps) => ({
  viewBox: '0 0 24 24',
  xmlns: 'http://www.w3.org/2000/svg',
  'aria-hidden': true as const,
  focusable: 'false' as const,
  ...props,
});

/* ---------------------------------------------------------------- frontend */

function NextIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <circle cx="12" cy="12" r="11" fill={INK} />
      <path
        d="M8.6 16.4V7.9h1.5l6 8.1"
        stroke={ON_INK}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M15 7.9h1.4v6.4" stroke={ON_INK} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ReactIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <circle cx="12" cy="12" r="2.1" fill="#38BDF8" />
      <g stroke="#38BDF8" strokeWidth="1.1" fill="none">
        <ellipse cx="12" cy="12" rx="10" ry="4.2" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
      </g>
    </svg>
  );
}

function TypeScriptIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <rect x="1.5" y="1.5" width="21" height="21" rx="3" fill="#3178C6" />
      <path
        d="M7 10.4h5.1M9.55 10.4v7"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M18.9 11.2a2.3 2.3 0 0 0-3.7.4c-.5 1.5 3.4 1.4 3.4 3.2 0 1-.9 1.8-2 1.8-1 0-1.7-.4-2.1-1.1"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function JavaScriptIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <rect x="1.5" y="1.5" width="21" height="21" rx="3" fill="#F7DF1E" />
      <path
        d="M10.2 9.6v5.6c0 1.2-.6 1.8-1.6 1.8-.8 0-1.3-.4-1.6-1"
        stroke="#0F172A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M17.5 10.5a2 2 0 0 0-3.3.3c-.4 1.3 3 1.3 3 2.9 0 .9-.8 1.5-1.8 1.5-.9 0-1.5-.3-1.9-1"
        stroke="#0F172A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Html5Icon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path d="M3.2 2.5h17.6l-1.6 17.1L12 21.5l-7.2-1.9L3.2 2.5Z" fill="#E44D26" />
      <path d="M12 4.2v15.7l5.8-1.6 1.4-14.1H12Z" fill="#F16529" />
      <path
        d="M7.3 7.2h9.4l-.2 2.2H9.7l.15 2.1h6.5l-.55 5.6-3.8 1.1-3.8-1.1-.25-2.7h1.9l.13 1.4 2.02.55 2.05-.55.2-2.3H7.75L7.3 7.2Z"
        fill="#fff"
      />
    </svg>
  );
}

function Css3Icon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path d="M3.2 2.5h17.6l-1.6 17.1L12 21.5l-7.2-1.9L3.2 2.5Z" fill="#1572B6" />
      <path d="M12 4.2v15.7l5.8-1.6 1.4-14.1H12Z" fill="#33A9DC" />
      <path
        d="M12 7.2h4.9l-.15 2.2H12V7.2Zm0 4.3h4.6l-.5 5.6-4.1 1.15v-2.3l2-.55.2-2.1H12v-1.8Z"
        fill="#fff"
      />
      <path
        d="M12 7.2v2.2H7.2L7.05 7.2H12Zm0 4.3v1.8H9.85l.13 1.5H12v2.3l-3.9-1.1-.27-2.9H12v-1.6Z"
        fill="#EBEBEB"
      />
    </svg>
  );
}

function TailwindIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path
        d="M12 6c-2.7 0-4.4 1.35-5.1 4.05.9-1.2 1.95-1.65 3.15-1.35.68.17 1.17.66 1.71 1.21.88.89 1.9 1.94 4.14 1.94 2.7 0 4.4-1.35 5.1-4.05-.9 1.2-1.95 1.65-3.15 1.35-.68-.17-1.17-.66-1.71-1.21C15.26 7.05 14.24 6 12 6ZM6.9 12.05c-2.7 0-4.4 1.35-5.1 4.05.9-1.2 1.95-1.65 3.15-1.35.68.17 1.17.66 1.71 1.21.88.89 1.9 1.94 4.14 1.94 2.7 0 4.4-1.35 5.1-4.05-.9 1.2-1.95 1.65-3.15 1.35-.68-.17-1.17-.66-1.71-1.21-.88-.89-1.9-1.94-4.14-1.94Z"
        fill="#38BDF8"
      />
    </svg>
  );
}

/* ----------------------------------------------------------------- backend */

function NodeIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path
        d="M12 1.8 21.2 7v10L12 22.2 2.8 17V7L12 1.8Z"
        fill="#539E43"
      />
      <path
        d="M13.9 15.7c-1.9 0-2.3-.9-2.3-1.6v-.3h1.3v.3c0 .3.1.6 1 .6.8 0 1-.2 1-.6 0-.4-.2-.5-1.2-.7-1.3-.2-2.1-.5-2.1-1.6 0-1 .8-1.6 2.2-1.6 1.5 0 2.2.5 2.2 1.8h-1.3c0-.5-.2-.7-.9-.7s-.9.2-.9.5c0 .4.2.5 1.2.6 1.3.2 2.1.5 2.1 1.6 0 1.1-.9 1.7-2.3 1.7Z"
        fill="#fff"
      />
      <path
        d="M9.1 9.1v5.2c0 .9-.6 1.4-1.5 1.4-.9 0-1.6-.5-1.6-1.5h1.2c0 .3.1.5.4.5.3 0 .3-.2.3-.5V9.1h1.2Z"
        fill="#fff"
      />
    </svg>
  );
}

function PythonIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path
        d="M11.9 2c-2.6 0-4.4.9-4.4 2.9v2h4.6v.7H5.7C3.7 7.6 2.4 9 2.4 11.9c0 2.7 1.1 4.3 3.1 4.3h1.5v-2.3c0-2 1.6-3.5 3.6-3.5h3.7c1.7 0 3.1-1.4 3.1-3.1V4.9C17.4 3 15.6 2 11.9 2Zm-2.5 1.6c.5 0 .9.4.9.9s-.4.9-.9.9-.9-.4-.9-.9.4-.9.9-.9Z"
        fill="#3B76F6"
      />
      <path
        d="M12.1 22c2.6 0 4.4-.9 4.4-2.9v-2h-4.6v-.7h6.4c2 0 3.3-1.4 3.3-4.3 0-2.7-1.1-4.3-3.1-4.3h-1.5v2.3c0 2-1.6 3.5-3.6 3.5H9.7c-1.7 0-3.1 1.4-3.1 3.1v3.4C6.6 21 8.4 22 12.1 22Zm2.5-1.6a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z"
        fill="#FBBF24"
      />
    </svg>
  );
}

function ExpressIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill={INK} />
      <text
        x="12"
        y="16.4"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fill={ON_INK}
      >
        ex
      </text>
    </svg>
  );
}

function RestApiIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#EFF5FF" />
      <path
        d="M9.4 7.6 5.8 12l3.6 4.4M14.6 7.6 18.2 12l-3.6 4.4M13.1 6.6l-2.2 10.8"
        stroke="#2563EB"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GraphQLIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path
        d="M12 2.6 20.1 7.3v9.4L12 21.4 3.9 16.7V7.3L12 2.6Z"
        stroke="#E535AB"
        strokeWidth="1.2"
        fill="none"
      />
      <path d="M12 4 4.6 16.8h14.8L12 4Z" stroke="#E535AB" strokeWidth="1.2" fill="none" />
      <g fill="#E535AB">
        <circle cx="12" cy="3.4" r="1.7" />
        <circle cx="20.1" cy="7.7" r="1.7" />
        <circle cx="20.1" cy="16.3" r="1.7" />
        <circle cx="12" cy="20.6" r="1.7" />
        <circle cx="3.9" cy="16.3" r="1.7" />
        <circle cx="3.9" cy="7.7" r="1.7" />
      </g>
    </svg>
  );
}

function SocketIoIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <circle cx="12" cy="12" r="10" fill={INK} />
      <path
        d="M15.9 7.4 9.2 12.1h3.3l-1.4 4.5 6.7-4.7h-3.3l1.4-4.5Z"
        fill={ON_INK}
      />
    </svg>
  );
}

/* ------------------------------------------------------------ data / cloud */

function MongoIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path
        d="M12 1.8c2.4 3 5.4 5.1 5.4 9.3 0 3.6-2.3 6.4-4.6 7.6l-.5 3.3h-.6l-.5-3.3c-2.3-1.2-4.6-4-4.6-7.6 0-4.2 3-6.3 5.4-9.3Z"
        fill="#4DB33D"
      />
      <path
        d="M12 1.8c2.4 3 5.4 5.1 5.4 9.3 0 3.6-2.3 6.4-4.6 7.6l-.5 3.3H12V1.8Z"
        fill="#3F9C35"
      />
      <path d="M12 5.4v13.4" stroke="#245C1F" strokeWidth=".8" />
    </svg>
  );
}

function PostgresIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      {/* Simplified elephant head. */}
      <path
        d="M12 2.6c4.4 0 7.4 2.7 7.4 6.6 0 3.4-1.2 7.2-3 9.9-.8 1.2-1.9 1.9-2.8 1.4-.7-.4-.8-1.5-.4-2.7l.5-1.5c-1.1.4-2.3.4-3.4 0l.5 1.5c.4 1.2.3 2.3-.4 2.7-.9.5-2-.2-2.8-1.4-1.8-2.7-3-6.5-3-9.9 0-3.9 3-6.6 7.4-6.6Z"
        fill="#336791"
      />
      <ellipse cx="9.4" cy="8.9" rx="1.2" ry="1.4" fill="#fff" />
      <ellipse cx="14.6" cy="8.9" rx="1.2" ry="1.4" fill="#fff" />
      <circle cx="9.5" cy="9.1" r=".6" fill="#0F172A" />
      <circle cx="14.5" cy="9.1" r=".6" fill="#0F172A" />
    </svg>
  );
}

function FirebaseIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path d="M4.2 17.6 6.6 2.9l3.5 6.3-5.9 8.4Z" fill="#FFA000" />
      <path d="M4.2 17.6 12.9 4.4l2.9 4.9L4.2 17.6Z" fill="#F57C00" />
      <path d="m4.2 17.6 13.4-4.1 2.2 5-7.7 3.6-7.9-4.5Z" fill="#FFCA28" />
    </svg>
  );
}

function SupabaseIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path d="M12.6 1.8 4 12.8h7.1l-.6 9.4L20 11.2h-7.1l.7-9.4Z" fill="#3ECF8E" />
    </svg>
  );
}

function AwsIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <text
        x="12"
        y="12.6"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fill={INK}
      >
        aws
      </text>
      <path
        d="M3.6 16.4c4.8 2.6 12 2.6 16.8 0"
        stroke="#FF9900"
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="m18.1 15.4 2.3 1-.7 2.3"
        stroke="#FF9900"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function DockerIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <g fill="#2496ED">
        <rect x="3.1" y="9.5" width="3.2" height="3" rx=".35" />
        <rect x="6.9" y="9.5" width="3.2" height="3" rx=".35" />
        <rect x="10.7" y="9.5" width="3.2" height="3" rx=".35" />
        <rect x="14.5" y="9.5" width="3.2" height="3" rx=".35" />
        <rect x="6.9" y="6.1" width="3.2" height="3" rx=".35" />
        <rect x="10.7" y="6.1" width="3.2" height="3" rx=".35" />
        <rect x="10.7" y="2.7" width="3.2" height="3" rx=".35" />
      </g>
      <path
        d="M1.4 13.1h20.3c.3 2.4-1 4.3-3.1 5.1-1.7.6-3.5.7-5 .4-1.7 1.9-4.2 2.7-6.8 2.2-2.4-.5-4.4-2.3-5.2-4.8-.3-1-.4-2-.2-2.9Z"
        fill="#2496ED"
      />
      <path
        d="M18.3 9.1c1-.7 2-.5 2.7.2.4-1.1-.2-2.3-1-2.9l-.5-.4-.4.5c-.7.8-1 1.7-.8 2.6Z"
        fill="#2496ED"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------- tools */

function GitIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path
        d="m22 11-9-9a1.4 1.4 0 0 0-2 0L8.8 4.2l2.5 2.5a1.7 1.7 0 0 1 2.2 2.2l2.4 2.4a1.7 1.7 0 1 1-1.1 1.1l-2.2-2.2v5.9a1.7 1.7 0 1 1-1.6-.1V9.9a1.7 1.7 0 0 1-.9-2.2L7.7 5.3 2 11a1.4 1.4 0 0 0 0 2l9 9a1.4 1.4 0 0 0 2 0l9-9a1.4 1.4 0 0 0 0-2Z"
        fill="#F05133"
      />
    </svg>
  );
}

function GitHubIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path
        d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48l-.01-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85l-.01 2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"
        fill={INK}
      />
    </svg>
  );
}

function VsCodeIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path d="m17.6 1.9-9.9 9.2-4.1-3.1-1.6.8v6.4l1.6.8 4.1-3.1 9.9 9.2 4.4-2.1V4l-4.4-2.1Z" fill="#0F172A" opacity=".08" />
      <path d="M18.1 2.2 9 11.9 3.6 7.8l-1.7.8v6.8l1.7.8L9 12.1l9.1 9.7 4-1.9V4.1l-4-1.9Z" fill="#22A6F2" />
      <path d="m18.1 6.6-6 5.4 6 5.4V6.6Z" fill="#0F81C6" />
    </svg>
  );
}

function FigmaIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path d="M8.7 2.4h3.3v4.8H8.7a2.4 2.4 0 1 1 0-4.8Z" fill="#F24E1E" />
      <path d="M12 2.4h3.3a2.4 2.4 0 1 1 0 4.8H12V2.4Z" fill="#FF7262" />
      <path d="M12 7.4h3.3a2.4 2.4 0 1 1 0 4.8H12V7.4Z" fill="#1ABCFE" />
      <path d="M8.7 7.4H12v4.8H8.7a2.4 2.4 0 1 1 0-4.8Z" fill="#A259FF" />
      <path d="M8.7 12.4H12v2.4a2.4 2.4 0 1 1-3.3-2.4Z" fill="#0ACF83" />
    </svg>
  );
}

function PostmanIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <circle cx="12" cy="12" r="10" fill="#FF6C37" />
      <path
        d="M15.9 8.1c-1.1-1.1-2.9-1.1-4 0l-2.5 2.5 1.4 1.4 2.5-2.5c.3-.3.9-.3 1.2 0 .3.3.3.9 0 1.2l-2.5 2.5c-.6.6-.6 1.5 0 2l-2.1 2.1-1.6-1.6 1.4-1.4"
        stroke="#fff"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function LinuxIcon(props: IconProps) {
  return (
    <svg {...base(props)} fill="none">
      <path
        d="M12 2c2.3 0 3.4 1.8 3.3 4.2-.1 1.6.4 2.3 1.3 3.6 1.2 1.7 2.2 3.4 2.2 5.2 0 1.5-.7 2.4-1.7 2.4-.7 0-1-.4-1.4-.4-.5 1.6-2 2.6-3.7 2.6s-3.2-1-3.7-2.6c-.4 0-.7.4-1.4.4-1 0-1.7-.9-1.7-2.4 0-1.8 1-3.5 2.2-5.2.9-1.3 1.4-2 1.3-3.6C8.6 3.8 9.7 2 12 2Z"
        fill={INK}
      />
      <ellipse cx="10.3" cy="6.6" rx="1" ry="1.3" fill={ON_INK} />
      <ellipse cx="13.7" cy="6.6" rx="1" ry="1.3" fill={ON_INK} />
      <circle cx="10.4" cy="6.9" r=".5" fill={INK} />
      <circle cx="13.6" cy="6.9" r=".5" fill={INK} />
      <path d="M12 8.6c.9 0 1.7.5 1.7 1s-.8.9-1.7.9-1.7-.4-1.7-.9.8-1 1.7-1Z" fill="#FBBF24" />
    </svg>
  );
}

/* ------------------------------------------------------------------ export */

export const techIcons = {
  'Next.js': NextIcon,
  React: ReactIcon,
  TypeScript: TypeScriptIcon,
  'Tailwind CSS': TailwindIcon,
  JavaScript: JavaScriptIcon,
  HTML5: Html5Icon,
  CSS3: Css3Icon,
  'Node.js': NodeIcon,
  Python: PythonIcon,
  'Express.js': ExpressIcon,
  'REST APIs': RestApiIcon,
  GraphQL: GraphQLIcon,
  'Socket.io': SocketIoIcon,
  MongoDB: MongoIcon,
  PostgreSQL: PostgresIcon,
  Firebase: FirebaseIcon,
  Supabase: SupabaseIcon,
  AWS: AwsIcon,
  Docker: DockerIcon,
  Git: GitIcon,
  GitHub: GitHubIcon,
  'VS Code': VsCodeIcon,
  Figma: FigmaIcon,
  Postman: PostmanIcon,
  Linux: LinuxIcon,
} as const;

export type TechName = keyof typeof techIcons;

/**
 * Deterministic accent so an unknown skill still looks intentional rather than
 * randomly coloured on every render.
 */
const FALLBACK_TONES = [
  '#7c3aed', '#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#14b8a6',
];

function initialsFor(name: string): string {
  const words = name.replace(/[^a-zA-Z0-9 .+#-]/g, ' ').trim().split(/[\s.]+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

/**
 * Renders a brand mark when one exists, and a generated monogram otherwise.
 *
 * This matters because skills are admin-editable: adding "Rust" from the
 * dashboard must not produce an empty tile just because no SVG is bundled for
 * it. `name` is intentionally a plain string, not the TechName union.
 */
export function TechIcon({
  name,
  className,
}: {
  name: TechName | string;
  className?: string;
}) {
  const label = String(name);

  // An admin-uploaded icon arrives as a Storage URL or a /public path.
  if (/^(https?:\/\/|\/)/.test(label)) {
    return (
      // Storage hostnames vary per project, so a plain <img> avoids having to
      // whitelist every project ref in next.config remotePatterns.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={label} alt="" className={className} loading="lazy" decoding="async" />
    );
  }

  const Icon = (techIcons as Record<string, typeof techIcons[TechName] | undefined>)[label];
  if (Icon) return <Icon className={className} />;
  let hash = 0;
  for (let i = 0; i < label.length; i += 1) hash = (hash * 31 + label.charCodeAt(i)) | 0;
  const tone = FALLBACK_TONES[Math.abs(hash) % FALLBACK_TONES.length];

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      role="img"
      aria-label={label}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="24" height="24" rx="6" fill={tone} opacity="0.18" />
      <rect x="0.5" y="0.5" width="23" height="23" rx="5.5" fill="none" stroke={tone} strokeOpacity="0.45" />
      <text
        x="12"
        y="16"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fill={tone}
      >
        {initialsFor(label)}
      </text>
    </svg>
  );
}
