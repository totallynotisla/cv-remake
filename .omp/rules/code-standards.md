# Code Standards

- **Icons**: NEVER use raw decorative unicode characters (like `↘`, `·`, `—`). ALWAYS import and use SVG components from `lucide-react`.
- **Logs**: NEVER leave `console.log` in production code. Use `console.error` or `console.warn` if necessary.
- **Types**: NEVER use explicit `any`. Use `unknown`, `void`, or proper types. Do not use `eslint-disable` to bypass `any` checks.
- **Tailwind Values**: AVOID arbitrary Tailwind values (e.g., `text-[11px] font-semibold uppercase tracking-[0.086em]`). Use custom utility classes like `text-caption` instead unless its custom value that are not in utility class.
- **Inline Styles**: AVOID React `style={{ ... }}` prop for standard styling. Reserve `style` ONLY for passing dynamic CSS custom properties (variables) like `style={{ "--width": "10rem" } as React.CSSProperties}`. ALWAYS use Tailwind arbitrary properties for static values.
- **Tailwind Config**: NEVER override standard spacing scale (rem) with pixel values in `tailwind.config.ts`.
