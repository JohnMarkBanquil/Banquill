import ArtistEditForm, { type ArtistEditData } from '@/components/artist-edit-form';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

type Props = {
    artist: ArtistEditData;
};

export default function EditArtist({ artist }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Artists', href: '/artists' },
                { title: 'Edit Artist', href: `/artists/${artist.id}/edit` },
            ]}
        >
            <Head title="Edit Artist" />

            <div className="min-h-screen bg-[#09090b] p-6 text-white">
                <div className="mx-auto max-w-3xl">
                    <Link href="/artists" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-orange-500">
                        <ArrowLeft size={17} />
                        Back to Artists
                    </Link>

                    <h1 className="text-3xl font-bold">Edit Artist</h1>
                    <p className="mt-2 text-sm text-gray-400">Update the artist information.</p>

                    <div className="mt-7">
                        <ArtistEditForm artist={artist} cancelHref="/artists" />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
