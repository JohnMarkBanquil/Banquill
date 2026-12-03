import MusicTrackEditForm, { type MusicTrackEditArtist, type MusicTrackEditData } from '@/components/music-track-edit-form';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

type Props = {
    track: MusicTrackEditData;
    artists: MusicTrackEditArtist[];
};

export default function EditTrack({ track, artists }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Music Tracks', href: '/music-tracks' },
        { title: 'Edit Track', href: `/music-tracks/${track.id}/edit` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Music Track" />

            <div className="min-h-screen bg-[#09090b] p-6 text-white">
                <div className="mx-auto max-w-3xl">
                    <Link href="/music-tracks" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-orange-500">
                        <ArrowLeft size={17} />
                        Back to Music Tracks
                    </Link>

                    <h1 className="text-3xl font-bold">Edit Music Track</h1>
                    <p className="mt-2 text-sm text-gray-400">Update the song information.</p>

                    <div className="mt-7">
                        <MusicTrackEditForm track={track} artists={artists} cancelHref="/music-tracks" />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
