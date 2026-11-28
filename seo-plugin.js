import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ===== Local SEO Site Meta: Surabhi Chaudhari =====
const SITE_URL = 'https://surabhichaudhari.design';

const SITE_META = {
    siteTitle: 'Surabhi Chaudhari | Textile Designer — The Art of Her Imagination',
    siteDescription: 'Interactive 3D textile design exhibition by Surabhi Chaudhari, Textile Designer from NIFT Daman. Explore botanical dreamscapes, Indian nostalgia, Jaipur surface embellishment, and storytelling through textiles.',
    aboutMe: "Surabhi Chaudhari is a Textile Designer graduated from the National Institute of Fashion Technology (NIFT), Daman. A collector of colours, patterns, stories, and ideas, creating tactile, evocative, and culturally grounded textiles.",
    githubUrl: '',
    linkedinUrl: 'https://www.linkedin.com/in/surabhi-chaudhari',
    instagramUrl: 'https://www.instagram.com/surabhi_chaudhari/',
    xUrl: '',
    tiktokUrl: '',
    youtubeUrl: 'https://www.behance.net/surabhichaudhari',
};

// ===== Local content file =====
const DEV_CONTENT_PATH = resolve(__dirname, 'public/site.content.dev.json');

function loadLocalContent() {
    try {
        return JSON.parse(readFileSync(DEV_CONTENT_PATH, 'utf8'));
    } catch {
        return { content: {} };
    }
}

function buildLocalSeoData() {
    const dev = loadLocalContent();
    const content = dev.content || {};

    const projects = [
        {
            title: 'Lullaby Collection',
            description: 'A botanical bedtime collection inspired by sleepy meadows, wildflowers, and tender poetry. Delicate floral repeat prints and soothing bedding styling.',
            url: `${SITE_URL}/#/lullaby`,
            seoTitle: 'Lullaby — Botanical & Dream-Inspired Textile Collection',
            seoDescription: 'Delicate hand-illustrated florals, organic repeats, and calming bedroom coordinates.',
            techStack: ['Surface Design', 'Repeat Print', 'Botanical Illustration', 'Textile Styling'],
        },
        {
            title: 'Desi Dreamscape',
            description: 'Vibrant celebration of Indian nostalgia, daily street rhythm, auto-rickshaws, chai stalls, and playful regional typography.',
            url: `${SITE_URL}/#/desi-dreamscape`,
            seoTitle: 'Desi Dreamscape — Indian Nostalgia & Pop Textile Art',
            seoDescription: 'Quirky motifs, cutting chai prints, and modern Indian pop-culture textiles.',
            techStack: ['Pop Art', 'Digital Textile', 'Typography', 'Surface Ornamentation'],
        },
        {
            title: 'Gulabi Sheher',
            description: 'Royal Rajasthani heritage inspired by the Pink City of Jaipur, intricate Hawa Mahal jharokhas, and handcrafted lehenga ensembles.',
            url: `${SITE_URL}/#/gulabi-sheher`,
            seoTitle: 'Gulabi Sheher — Jaipur Heritage & Handcrafted Bridal Ensembles',
            seoDescription: 'Architectural motifs, zardozi embroidery, gota patti work, and royal festive ghagras.',
            techStack: ['Zardozi', 'Gota Patti', 'Hand Embroidery', 'Heritage Textiles'],
        },
        {
            title: 'Beyond Red',
            description: 'Cozy sunflower repeats, warm homeware fabrics, and emotional storytelling celebrating love and home.',
            url: `${SITE_URL}/#/beyond-red`,
            seoTitle: 'Beyond Red — Sunflowers, Warm Interiors & Repeat Patterns',
            seoDescription: 'Geometric floral repeat prints, warm golden palettes, and modern home decor textiles.',
            techStack: ['Pattern Design', 'Home Textiles', 'Screen Print', 'Color Theory'],
        },
        {
            title: 'Neela Circus',
            description: 'Neela Circus combines the charm of Jaipur blue pottery with the playful spirit of a carnival — whimsical circus characters, traditional motifs, and WGSN colourways.',
            url: `${SITE_URL}/#/neela-circus`,
            seoTitle: 'Neela Circus — Textile & Surface Design Collection',
            seoDescription: 'A playful exploration of print, pattern and colour uniting Jaipur blue pottery with carnival motifs.',
            techStack: ['Print Design', 'Jaipur Blue Pottery', 'Repeat Development', 'WGSN Colourways'],
        },
    ];

    const awards = [
        {
            title: 'NIFT Daman Graduation Showcase',
            category: 'sotd',
            date: '2025',
            url: SITE_URL,
            seoTitle: 'National Institute of Fashion Technology (NIFT) Daman',
            seoDescription: 'Bachelor of Design in Textile Design.',
        },
        {
            title: 'Pantaloons Kidswear Textile Internship',
            category: 'sotd',
            date: '2024',
            url: SITE_URL,
            seoTitle: 'Pantaloons — Aditya Birla Fashion and Retail',
            seoDescription: 'Print design, graphic placement, and kidswear textile collections.',
        },
        {
            title: 'Aptapaas Surface & Print Internship',
            category: 'other',
            date: '2024',
            url: SITE_URL,
            seoTitle: 'Aptapaas Textile Studio',
            seoDescription: 'Bespoke hand block prints and screen printing development.',
        },
    ];

    const studio = [];
    const faqList = [
        {
            question: 'Who is Surabhi Chaudhari?',
            answer: 'Surabhi Chaudhari is an Indian Textile Designer graduating from the National Institute of Fashion Technology (NIFT), Daman, specializing in surface pattern design, print collections, and heritage textiles.',
        },
        {
            question: 'What textile design services does Surabhi provide?',
            answer: 'Surabhi specializes in print and pattern design for fashion and home textiles, surface ornamentation (embroidery and embellishment), trend forecasting, color palette development, and brand packaging.',
        },
    ];

    return { globalInfo: SITE_META, projects, studio, awards, faqList };
}

function formatIsoDate(dateString) {
    if (!dateString) return undefined;
    if (dateString.includes('T')) return dateString;
    return `${dateString}T12:00:00Z`;
}

function buildJsonLd(globalInfo, projects, studio, awards, faqList) {
    const graph = [];

    // --- 1. Person: Surabhi Chaudhari ---
    const person = {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: 'Surabhi Chaudhari',
        alternateName: ['Surabhi Chaudhari', 'Surabhi', 'Surabhi NIFT'],
        url: SITE_URL,
        jobTitle: 'Textile Designer',
        alumniOf: {
            '@type': 'EducationalOrganization',
            name: 'National Institute of Fashion Technology (NIFT), Daman',
        },
        description: globalInfo?.aboutMe || 'Textile Designer specializing in print, surface ornamentation, and heritage storytelling.',
        knowsAbout: [
            'Textile Design',
            'Print Design',
            'Surface Ornamentation',
            'Weaving',
            'Dyeing',
            'Adobe Illustrator',
            'Photoshop',
            'Pattern Repeat',
            'Hand Embroidery',
            'Trend Forecasting',
        ],
        sameAs: [
            globalInfo?.linkedinUrl,
            globalInfo?.instagramUrl,
            globalInfo?.youtubeUrl,
        ].filter(Boolean),
    };
    graph.push(person);

    // --- 2. WebSite ---
    const website = {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: globalInfo?.siteTitle || 'Surabhi Chaudhari | Textile Designer',
        description: globalInfo?.siteDescription || 'The Art of Her Imagination — 3D Textile Design Exhibition',
        publisher: { '@id': `${SITE_URL}/#person` },
    };
    graph.push(website);

    // --- 3. ProfilePage ---
    const profilePage = {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#profilepage`,
        url: SITE_URL,
        mainEntity: { '@id': `${SITE_URL}/#person` },
        about: { '@id': `${SITE_URL}/#person` },
    };
    graph.push(profilePage);

    // --- 4. FAQPage ---
    if (faqList && faqList.length > 0) {
        const faqPage = {
            '@type': 'FAQPage',
            '@id': `${SITE_URL}/#faq`,
            mainEntity: faqList.map((item) => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: item.answer,
                },
            })),
        };
        graph.push(faqPage);
    }

    // --- 5. ItemList: Textile Collections ---
    if (projects && projects.length > 0) {
        graph.push({
            '@type': 'ItemList',
            '@id': `${SITE_URL}/#projectslist`,
            name: 'Textile Collections by Surabhi Chaudhari',
            description: 'Signature textile design collections showcasing botanical prints, Indian heritage, and surface patterns.',
            numberOfItems: projects.length,
            itemListElement: projects.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                item: {
                    '@type': 'CreativeWork',
                    name: p.seoTitle || p.title,
                    description: p.seoDescription || p.description || '',
                    url: p.url || undefined,
                    creator: { '@id': `${SITE_URL}/#person` },
                    keywords: (p.techStack || []).join(', '),
                },
            })),
        });

        projects.forEach((p) => {
            const projectSlug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            graph.push({
                '@type': 'CreativeWork',
                '@id': `${SITE_URL}/#project-${projectSlug}`,
                name: p.seoTitle || p.title,
                description: p.seoDescription || p.description || '',
                url: p.url || undefined,
                creator: { '@id': `${SITE_URL}/#person` },
                keywords: (p.techStack || []).join(', '),
            });
        });
    }

    return {
        '@context': 'https://schema.org',
        '@graph': graph,
    };
}

function buildLlmsTxt(globalInfo, projects, studio, awards, faqList) {
    let content = `# Surabhi Chaudhari — Textile Designer\n`;
    content += `> The Art of Her Imagination · NIFT Daman\n\n`;

    content += `## Professional Summary\n`;
    content += `${globalInfo?.aboutMe || ''}\n\n`;

    content += `## Core Disciplines & Expertise\n`;
    content += `- Textile Design, Surface Pattern Repeat, Botanical Illustration, Hand Embroidery, Zardozi, Gota Patti, Weaving & Dyeing, Adobe Creative Suite.\n\n`;

    if (projects && projects.length > 0) {
        content += `## Featured Textile Collections\n`;
        projects.forEach((p) => {
            content += `- [${p.seoTitle || p.title}](${p.url || SITE_URL}): ${p.seoDescription || p.description || ''}\n`;
        });
        content += `\n`;
    }

    if (awards && awards.length > 0) {
        content += `## Education & Professional Experience\n`;
        awards.forEach((a) => {
            content += `- **${a.title}** (${a.date}): ${a.seoDescription || ''}\n`;
        });
        content += `\n`;
    }

    if (faqList && faqList.length > 0) {
        content += `## Frequently Asked Questions\n`;
        faqList.forEach((item) => {
            content += `- **${item.question}**\n`;
            content += `  ${item.answer}\n`;
        });
    }

    return content;
}

export function generateSeoHtml() {
    let cachedLlmsContent = '';

    async function getLlmsContent() {
        if (!cachedLlmsContent) {
            try {
                const { globalInfo, projects, studio, awards, faqList } = buildLocalSeoData();
                cachedLlmsContent = buildLlmsTxt(globalInfo, projects, studio, awards, faqList);
            } catch (e) {
                cachedLlmsContent = `# Surabhi Chaudhari\n> Textile Designer · NIFT Daman\n`;
            }
        }
        return cachedLlmsContent;
    }

    return {
        name: 'local-seo-plugin',

        configureServer(server) {
            server.middlewares.use(async (req, res, next) => {
                if (req.url === '/llms.txt') {
                    const content = await getLlmsContent();
                    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                    res.end(content);
                } else {
                    next();
                }
            });
        },

        async transformIndexHtml(html) {
            try {
                const { globalInfo, projects, studio, awards, faqList } = buildLocalSeoData();

                const siteTitle = globalInfo?.siteTitle || 'Surabhi Chaudhari | Textile Designer — The Art of Her Imagination';
                const siteDescription = globalInfo?.siteDescription || 'Interactive 3D textile design exhibition by Surabhi Chaudhari (NIFT Daman).';
                const aboutMe = globalInfo?.aboutMe || 'Textile Designer specializing in print, surface pattern design, and Indian heritage craftsmanship.';

                cachedLlmsContent = buildLlmsTxt(globalInfo, projects, studio, awards, faqList);

                let seoHtml = `\n<div id="seo-content" class="sr-only-seo">\n`;
                seoHtml += `  <header>\n`;
                seoHtml += `    <h1>${siteTitle}</h1>\n`;
                seoHtml += `    <p>${siteDescription}</p>\n`;
                seoHtml += `  </header>\n`;

                seoHtml += `  <section id="about">\n`;
                seoHtml += `    <h2>About Surabhi Chaudhari</h2>\n`;
                seoHtml += `    <p>${aboutMe}</p>\n`;
                if (globalInfo?.linkedinUrl) seoHtml += `    <a href="${globalInfo.linkedinUrl}">LinkedIn</a>\n`;
                if (globalInfo?.instagramUrl) seoHtml += `    <a href="${globalInfo.instagramUrl}">Instagram</a>\n`;
                if (globalInfo?.youtubeUrl) seoHtml += `    <a href="${globalInfo.youtubeUrl}">Behance</a>\n`;
                seoHtml += `  </section>\n`;

                if (projects && projects.length > 0) {
                    seoHtml += `  <section id="collections">\n    <h2>Textile Collections</h2>\n    <ul>\n`;
                    projects.forEach((p) => {
                        seoHtml += `      <li>\n        <h3>${p.seoTitle || p.title}</h3>\n        <p>${p.seoDescription || p.description || ''}</p>\n        <a href="${p.url}">Explore ${p.title}</a>\n      </li>\n`;
                    });
                    seoHtml += `    </ul>\n  </section>\n`;
                }

                seoHtml += `</div>\n`;

                const jsonLdSchemas = buildJsonLd(globalInfo, projects, studio, awards, faqList);
                const jsonLdScript = `\n  <!-- Dynamic Structured Data (JSON-LD) — generated from local content at build time -->\n  <script type="application/ld+json">\n${JSON.stringify(jsonLdSchemas, null, 2)}\n  </script>\n`;

                let transformedHtml = html.replace(
                    /<title>(.*?)<\/title>/,
                    `<title>${siteTitle}</title>`
                );

                if (transformedHtml.includes('<meta name="description"')) {
                    transformedHtml = transformedHtml.replace(
                        /<meta name="description" content="(.*?)"\s*\/?>/,
                        `<meta name="description" content="${siteDescription}" />`
                    );
                }

                transformedHtml = transformedHtml
                    .replace(
                        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
                        `<meta property="og:title" content="${siteTitle}" />`
                    )
                    .replace(
                        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
                        `<meta property="og:description" content="${siteDescription}" />`
                    )
                    .replace(
                        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
                        `<meta name="twitter:title" content="${siteTitle}" />`
                    )
                    .replace(
                        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
                        `<meta name="twitter:description" content="${siteDescription}" />`
                    );

                transformedHtml = transformedHtml.replace('</head>', `${jsonLdScript}</head>`);

                if (transformedHtml.includes('id="seo-content"')) {
                    transformedHtml = transformedHtml.replace(
                        /<div id="seo-content" class="sr-only-seo">[\s\S]*?<\/div>/,
                        seoHtml
                    );
                } else {
                    transformedHtml = transformedHtml.replace('</body>', `${seoHtml}</body>`);
                }

                return transformedHtml;
            } catch (error) {
                console.error('SEO Plugin Error:', error);
                return html;
            }
        },

        async generateBundle() {
            const content = await getLlmsContent();
            this.emitFile({
                type: 'asset',
                fileName: 'llms.txt',
                source: content,
            });
        },
    };
}
