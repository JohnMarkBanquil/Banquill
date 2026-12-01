import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-orange-500 text-black">
                <AppLogoIcon className="size-5 text-black" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-none font-semibold">
                    Royalty<span className="text-orange-500">Flow</span>
                </span>
            </div>
        </>
    );
}
