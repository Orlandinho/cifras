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
        '[A-G](?:[#b])?(?:maj|min|dim|aug|sus|add|\\+|m|M)*(?:\\d{1,2})?(?:maj|min|dim|aug|sus|add|\\+|m|M)*(?:\\([^)]+\\))?(?:\\/[A-G](?:[#b])?)?';

    // Captura acordes sem casar palavras como Intro, Tom, etc.
    const CHORD_REGEX = new RegExp(`(?<![A-Za-z0-9_#b])(${CHORD_PATTERN})(?![A-Za-z0-9_#b])`, 'g');

    const SINGLE_CHORD_REGEX = new RegExp(`^${CHORD_PATTERN}$`);

    // Rótulos permitidos no início de uma linha de acordes (case-insensitive)
    const PREFIX_LABEL_REGEX =
        /^(?:intro(?:dução|ducao)?|tom|refr[aã]o|verso|solo|ponte|final|interl[uú]dio|outro)\s*[:\-–—]?\s*/i;

    function transposeChord(chord: string, semitones: number) {
        if (semitones === 0) return chord;

        try {
            return transpose(chord).up(semitones).toString();
        } catch {
            return chord;
        }
    }

    function isChordLine(line: string) {
        const trimmed = line.trim();
        if (!trimmed) return false;
        if (/^\[.*]$/.test(trimmed)) return false;
        if (/^[A-Ga-g]?\|?-/.test(trimmed) || /-{3,}/.test(trimmed)) return false;

        // Se houver prefixo conhecido (ex.: "Intro: " ou "Tom: "), avalia o que vem depois
        const contentWithoutPrefix = trimmed.replace(PREFIX_LABEL_REGEX, '').trim();
        if (!contentWithoutPrefix) return false;

        const tokens = contentWithoutPrefix.split(/\s+/);
        const chordCount = tokens.filter((token: string) => SINGLE_CHORD_REGEX.test(token)).length;

        return chordCount > 0 && chordCount / tokens.length >= 0.6;
    }

    function renderChordLine(line: string, semitones: number, chordClassName: string) {
        const parts = [];
        let lastIndex = 0;

        for (const match of line.matchAll(CHORD_REGEX)) {
            const start = match.index ?? 0;
            const rawChord = match[0];

            if (start > lastIndex) {
                parts.push(line.slice(lastIndex, start));
            }

            const displayedChord = transposeChord(rawChord, semitones);

            parts.push(
                <span key={`${start}-${displayedChord}`} className={chordClassName}>
                    {displayedChord}
                </span>,
            );

            lastIndex = start + rawChord.length;
        }

        if (lastIndex < line.length) {
            parts.push(line.slice(lastIndex));
        }

        return parts;
    }

    const chordClassName = 'text-orange-600';

    const lines = useMemo(() => {
        if (!song) return [];
        return song.body.split('\n');
    }, [song]);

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
