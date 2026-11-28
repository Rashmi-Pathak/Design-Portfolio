import { useMemo } from 'react';
import { useSiteConfig } from '../../../context/SiteConfigContext';
import '../../../styles/ContactPage.scss';

const ArchIcon = ({ kind }) => {
    switch (kind) {
        case 'behance':
            return (
                <svg viewBox="0 0 28 28" aria-hidden="true">
                    <path d="M4 9.5h5.2a2.6 2.6 0 0 1 0 5.2H4V9.5Zm0 5.2h5.7a2.8 2.8 0 0 1 0 5.6H4v-5.6Z" />
                    <path d="M16.5 11.2h6M16 17.5a3.6 3.6 0 1 1 7.2 0H16Zm0 0c0 2 1.6 3.3 3.7 3.3 1.4 0 2.5-.6 3.1-1.5" />
                </svg>
            );
        case 'nift-email':
            return (
                <svg viewBox="0 0 28 28" aria-hidden="true">
                    <rect x="4" y="7" width="20" height="14" rx="2" />
                    <path d="m4.5 8 9.5 7 9.5-7" />
                    <circle cx="14" cy="15" r="1.1" />
                </svg>
            );
        case 'personal-email':
            return (
                <svg viewBox="0 0 28 28" aria-hidden="true">
                    <rect x="4" y="7" width="20" height="14" rx="2" />
                    <path d="m4.5 8.5 9.5 6.5 9.5-6.5" />
                    <path d="M9.5 18.5h9" />
                </svg>
            );
        case 'instagram-personal':
            return (
                <svg viewBox="0 0 28 28" aria-hidden="true">
                    <rect x="5" y="5" width="18" height="18" rx="5" />
                    <circle cx="14" cy="14" r="4" />
                    <circle cx="19.2" cy="8.8" r="1" />
                </svg>
            );
        case 'instagram-work':
        default:
            return (
                <svg viewBox="0 0 28 28" aria-hidden="true">
                    <rect x="5" y="5" width="18" height="18" rx="5" />
                    <path d="M14 9.5 17.5 14 14 18.5 10.5 14Z" />
                    <circle cx="19.2" cy="8.8" r="1" />
                </svg>
            );
    }
};

const ContactPage = ({ isExiting = false }) => {
    const { rawConfig } = useSiteConfig();

    const archways = useMemo(() => {
        const contactRoom = rawConfig?.rooms?.find((r) => r.id === 'contact');
        const content = contactRoom?.content || {};
        const socials = content.socials || [];

        const findSocialUrl = (id, fallback) =>
            socials.find((s) => s.id === id)?.url || fallback;

        const niftEmail = content.email || 'surabhi.chaudhari@nift.ac.in';
        const personalEmail = content.personalEmail || 'surabhic510@gmail.com';
        const behanceUrl = findSocialUrl('behance', 'https://www.behance.net/surabhichaudha3');
        const igPersonalUrl = findSocialUrl('instagram-personal', 'https://www.instagram.com/_sure.a.bee_?avpt=MWU2NjJwcmgwc2Rwaw==');
        const igWorkUrl = findSocialUrl('instagram-work', 'https://www.instagram.com/sour.werks?gwpx=MjdvM2lzeDdod3k3');

        return [
            {
                id: 'behance',
                kind: 'behance',
                label: 'BEHANCE',
                description: 'Explore my curated work.',
                href: behanceUrl,
                external: true,
            },
            {
                id: 'nift-email',
                kind: 'nift-email',
                label: 'NIFT EMAIL',
                description: 'Write to me through my NIFT email.',
                href: `mailto:${niftEmail}`,
                external: false,
            },
            {
                id: 'personal-email',
                kind: 'personal-email',
                label: 'PERSONAL EMAIL',
                description: 'Reach out to me directly.',
                href: `mailto:${personalEmail}`,
                external: false,
            },
            {
                id: 'instagram-personal',
                kind: 'instagram-personal',
                label: 'INSTAGRAM (PERSONAL)',
                description: 'A glimpse into my personal world.',
                href: igPersonalUrl,
                external: true,
            },
            {
                id: 'instagram-work',
                kind: 'instagram-work',
                label: 'INSTAGRAM (WORK)',
                description: 'Explore my textile design work.',
                href: igWorkUrl,
                external: true,
            },
        ];
    }, [rawConfig]);

    return (
        <main
            className={`contact-atelier-page ${isExiting ? 'is-exiting' : ''}`}
            aria-label="Contact Surabhi Chaudhary"
        >
            <div className="contact-atelier-page__scroll">
                <div className="contact-atelier-page__inner">
                    <header className="contact-atelier-header">
                        <span className="contact-atelier-header__eyebrow">GET IN TOUCH</span>
                        <h1 className="contact-atelier-header__title">CONTACT</h1>
                        <p className="contact-atelier-header__subtitle">
                            For collaborations, opportunities or just to say hello.
                        </p>
                    </header>

                    <nav className="contact-archways" aria-label="Contact channels">
                        {archways.map((item, idx) => (
                            <a
                                key={item.id}
                                href={item.href}
                                target={item.external ? '_blank' : undefined}
                                rel={item.external ? 'noopener noreferrer' : undefined}
                                className="contact-arch"
                                style={{ '--arch-index': idx }}
                            >
                                <span className="contact-arch__inner-outline" aria-hidden="true" />
                                <span className="contact-arch__apex" aria-hidden="true" />

                                <span className="contact-arch__icon">
                                    <ArchIcon kind={item.kind} />
                                </span>

                                <span className="contact-arch__label">{item.label}</span>
                                <span className="contact-arch__desc">{item.description}</span>

                                <span className="contact-arch__arrow" aria-hidden="true">→</span>
                            </a>
                        ))}
                    </nav>
                </div>
            </div>
        </main>
    );
};

export default ContactPage;
