import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, Song } from '@/types';
import { Head } from '@inertiajs/react';
import { transpose } from 'chord-transposer';
import {
    ClipboardCheckIcon,
    ClipboardIcon,
    Columns2Icon,
    Mic2Icon,
    MinusCircleIcon,
    PlusCircleIcon,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';

export default function Show({ song }: { song: Song }) {
    const [columns, setColumns] = useState<boolean>(false);
    const [showLyrics, setShowLyrics] = useState<boolean>(false);
    const [copiedLyrics, setCopiedLyrics] = useState<string>('');
    const [semitones, setSemitones] = useState<number>(0);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Cifras',
            href: '/cifras',
        },
        {
            title: song.artist.name,
            href: '/artistas/' + song.artist.slug,
        },
        {
            title: song.title,
            href: '/artistas/' + song.artist.slug + '/' + song.slug,
        },
    ];

    async function copyLyrics() {
        try {
            await navigator.clipboard.writeText(song.lyrics);
            const clipboardText = await navigator.clipboard.readText();
            setCopiedLyrics(clipboardText);
        } catch (error) {
            console.error('Erro ao copiar texto:', error);
        }
    }

    const CHORD_PATTERN =
        '[A-G](?:[#b])?(?:maj7|7M|7\\+|maj|min|dim|aug|sus|add|\\+|m|M)*(?:\\d{1,2})?(?:maj7|7M|7\\+|maj|min|dim|aug|sus|add|\\+|m|M)*(?:\\([^)]+\\))?(?:\\/[A-G](?:[#b])?(?:[#b])?)?';

    const CHORD_REGEX = new RegExp(`(?<![A-Za-z0-9_#b])(${CHORD_PATTERN})(?![A-Za-z0-9_#b])`, 'g');

    const SINGLE_CHORD_REGEX = new RegExp(`^${CHORD_PATTERN}$`);

    // Rótulos permitidos no início de uma linha de acordes (case-insensitive)
    const PREFIX_LABEL_REGEX =
        /^(?:intro(?:dução|ducao)?|tom|refr[aã]o|verso|solo|ponte|final|interl[uú]dio|outro)\s*[:\-–—]?\s*/i;

    const CODE_8023 = String.fromCharCode(8023);
    const CODE_8203 = String.fromCharCode(8203);

    const INVISIBLE_CODES_REGEX = new RegExp(`[\\u200B-\\u200D\\uFEFF${CODE_8023}${CODE_8203}]`, 'g');

    function cleanInvisibleChars(text = '') {
        return text
            .split(CODE_8023)
            .join('')
            .split(CODE_8203)
            .join('')
            .replace(INVISIBLE_CODES_REGEX, '')
            .replace(/\u00A0/g, ' ');
    }

    function transposeChord(chord: string, semitones: number) {
        if (semitones === 0) return chord;

        try {
            return transpose(chord).up(semitones).toString();
        } catch {
            return chord;
        }
    }

    function cleanChordToken(token: string) {
        return token.replace(/^[([{"']+|[,;:.!?]+$/g, '');
    }

    function isChordLine(line: string) {
        const trimmed = cleanInvisibleChars(line).trim();
        if (!trimmed) return false;
        if (/^[A-Ga-g]?\|?-/.test(trimmed) || /-{3,}/.test(trimmed)) return false;
        if (/^\[[^\]]+]$/.test(trimmed)) return false;

        const contentWithoutPrefix = trimmed.replace(PREFIX_LABEL_REGEX, '').trim();
        if (!contentWithoutPrefix) return false;

        const tokens = contentWithoutPrefix.split(/\s+/);

        const chordCount = tokens.filter((token) => {
            const cleanToken = cleanChordToken(token);
            return SINGLE_CHORD_REGEX.test(cleanToken);
        }).length;

        if (chordCount === 0) return false;
        if (tokens.length <= 2 && chordCount >= 1) return true;

        return chordCount / tokens.length >= 0.6;
    }

    function renderChordLine(line: string, semitones: number, chordClassName: string) {
        const safeLine = cleanInvisibleChars(line);
        const parts = [];
        let lastIndex = 0;

        for (const match of safeLine.matchAll(CHORD_REGEX)) {
            const start = match.index ?? 0;
            const rawChord = match[0];

            if (start > lastIndex) {
                parts.push(safeLine.slice(lastIndex, start));
            }

            const displayedChord = transposeChord(rawChord, semitones);

            parts.push(
                <span key={`${start}-${displayedChord}`} className={chordClassName}>
                    {displayedChord}
                </span>,
            );

            lastIndex = start + rawChord.length;
        }

        if (lastIndex < safeLine.length) {
            parts.push(safeLine.slice(lastIndex));
        }

        return parts;
    }

    const chordClassName = 'text-orange-600';

    const sanitizedBody = useMemo(() => {
        if (!song?.body) return '';
        return cleanInvisibleChars(song.body);
    }, [song?.body]);

    const lines = useMemo(() => {
        if (!sanitizedBody) return [];
        return sanitizedBody.split(/\r?\n/);
    }, [sanitizedBody]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={song.title} />
            <div className="py-6">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-neutral-100 shadow-sm sm:rounded-lg dark:bg-neutral-900">
                        <div className="absolute">
                            <button
                                onClick={() => setColumns(!columns)}
                                className="relative mt-4 ml-4 block cursor-pointer"
                            >
                                <Columns2Icon
                                    className={`size-6 ${columns ? 'text-sky-400 hover:text-sky-600' : 'text-neutral-400 hover:text-neutral-600'}`}
                                />
                            </button>
                            <button
                                onClick={() => setShowLyrics(!showLyrics)}
                                className={`mt-4 ml-4 block cursor-pointer ${!song.lyrics ? 'hidden' : ''}`}
                            >
                                <Mic2Icon
                                    className={`size-6 ${showLyrics ? 'text-fuchsia-400 hover:text-fuchsia-600' : 'text-neutral-400 hover:text-neutral-600'}`}
                                />
                            </button>
                            <button
                                onClick={() => setSemitones((s) => s + 1)}
                                className={`mt-4 ml-4 block cursor-pointer ${showLyrics ? 'hidden' : ''}`}
                            >
                                <PlusCircleIcon
                                    className={`size-6 ${semitones > 0 ? 'text-yellow-400 hover:text-yellow-600' : 'text-neutral-400 hover:text-neutral-600'}`}
                                />
                            </button>
                            <button
                                onClick={() => setSemitones((s) => s - 1)}
                                className={`mt-4 ml-4 block cursor-pointer ${showLyrics ? 'hidden' : ''}`}
                            >
                                <MinusCircleIcon
                                    className={`size-6 ${semitones < 0 ? 'text-yellow-400 hover:text-yellow-600' : 'text-neutral-400 hover:text-neutral-600'}`}
                                />
                            </button>
                            <button
                                onClick={() => copyLyrics()}
                                className={`mt-4 ml-4 block cursor-pointer ${!showLyrics ? 'hidden' : ''}`}
                            >
                                <ClipboardCheckIcon
                                    className={`size-6 text-green-400 hover:text-green-600 ${copiedLyrics && copiedLyrics === song.lyrics ? '' : 'hidden'}`}
                                />
                                <ClipboardIcon
                                    className={`size-6 text-neutral-400 hover:text-neutral-600 ${!copiedLyrics || copiedLyrics !== song.lyrics ? '' : 'hidden'}`}
                                />
                            </button>
                        </div>
                        <div className="overflow-x-auto p-6 text-center">
                            <pre className={`text-xs md:text-sm lg:text-base ${columns ? 'columns-2' : ''}`}>
                                {showLyrics
                                    ? song.lyrics
                                    : lines.map((line, index) => (
                                          <React.Fragment key={index}>
                                              {isChordLine(line)
                                                  ? renderChordLine(line, semitones, chordClassName)
                                                  : line}
                                              {index < lines.length - 1 ? '\n' : null}
                                          </React.Fragment>
                                      ))}
                            </pre>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
