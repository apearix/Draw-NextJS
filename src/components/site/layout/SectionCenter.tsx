import { type LucideIcon } from "lucide-react";

interface SectionCenterProps {
    badge?: string;
    badgeIcon?: LucideIcon | React.ComponentType<{ className?: string }>;
    title: string;
    titleHighlight?: string;
    subtitle: string;
    className?: string;
}

export function SectionCenter({
    badge,
    badgeIcon: BadgeIcon,
    title,
    titleHighlight,
    subtitle,
    className,
}: SectionCenterProps) {
    return (
        <div className={`text-center mb-8 gap-6 space-y-3 ${className || ''}`}>
            <div className="max-w-4xl space-y-3 mx-auto">
                {badge && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface border border-border text-xs font-semibold tracking-wider uppercase text-heading shadow-2xs">
                        {BadgeIcon && <BadgeIcon className="h-3.5 w-3.5" />}
                        <span>{badge}</span>
                    </span>
                )}
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl  text-heading" >
                    {title}{' '}
                    {titleHighlight && (
                        <>
                            <br className="hidden sm:inline" />
                            <span className="bg-linear-110 from-primary via-[#9B72FF] to-accent-purple bg-clip-text text-transparent">
                                {titleHighlight}
                            </span>
                        </>
                    )}
                </h2>
            </div>

            {subtitle && (
                <p className="max-w-4xl mx-auto text-base leading-relaxed text-body sm:text-lg">
                    {subtitle}
                </p>
            )}
        </div>
    );
}