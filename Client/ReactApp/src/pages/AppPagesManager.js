// src/AppPagesManager.js
import MediasListOfCategoriePage from "./MediasListOfCategoriePage.js";
import MediaPresentationPage from "./MediaPresentationPage";
import HomePage from "./HomePage";
import WatchedMediasPage from "./WatchedMediasPage";
import BookmarkedMediasPage from "./BookmarkedMediasPage";
import ResearchPage from "./ResearchPage";
import TorrentLinkPage from "./TorrentLinkPage";
import WatchPartyPage from "./WatchPartyPage";

import { useEffect, useState, useRef } from 'react';

export function AppPagesManager({ activePage, onHomeReady, onHomeFail }) {
    const [pageComponentsStack, setPageComponentsStack] = useState([]);
    const pageComponentsStackRef = useRef([]);

    useEffect(() => {
        const pageDef = pages.find(p => p.id === activePage.id);
        const pageComponent = pageDef
            ? pageDef.component(activePage.parameter)
            : () => <HomePage onReady={onHomeReady} onFail={onHomeFail} />;
        pageComponentsStackRef.current = [{ component: pageComponent, scrollPosition: 0 }];
        setPageComponentsStack(pageComponentsStackRef.current.map(pc => pc.component));
    }, [activePage]);

    useEffect(() => {
        const last = pageComponentsStackRef.current.length - 1;
        window.scrollTo(0, pageComponentsStackRef.current[last].scrollPosition);
    }, [pageComponentsStack]);

    const onMediaClick = (media) => {
        const def = pages.find(p => p.id === PageIds.mediaPresentationPage);
        const pageComponent = def.component(media.id);
        const current = pageComponentsStackRef.current;
        current[current.length - 1].scrollPosition = window.scrollY;
        current.push({ component: pageComponent, scrollPosition: 0 });
        setPageComponentsStack(current.map(pc => pc.component));
    };

    const backToPreviousComponent = () => {
        const current = pageComponentsStackRef.current;
        if (current.length > 1) current.pop();
        setPageComponentsStack(current.map(pc => pc.component));
    };

    const pages = [
        {
            id: PageIds.homePage,
            component: () => (
                <HomePage
                    onReady={onHomeReady}
                    onFail={onHomeFail}
                    onMediaClick={onMediaClick}
                />
            )
        },
        {
            id: PageIds.mediasListOfCategoriePage,
            component: ({ categorie, type }) => (
                <MediasListOfCategoriePage
                    categorie={categorie}
                    type={type}
                    onMediaClick={onMediaClick}
                />
            )
        },
        {
            id: PageIds.watchedMediasListPage,
            component: () => <WatchedMediasPage onMediaClick={onMediaClick} />
        },
        {
            id: PageIds.bookmarkedMediasListPage,
            component: () => <BookmarkedMediasPage onMediaClick={onMediaClick} />
        },
        {
            id: PageIds.researchPage,
            component: () => <ResearchPage onMediaClick={onMediaClick} />
        },
        {
            id: PageIds.mediaPresentationPage,
            component: (mediaId) => (
                <MediaPresentationPage
                    mediaId={mediaId}
                    onSimilarMediaClick={onMediaClick}
                    onCloseClick={backToPreviousComponent}
                />
            )
        },
        {
            id: PageIds.torrentLinkPage,
            component: () => <TorrentLinkPage />
        },
        {
            id: PageIds.watchPartyPage,
            component: () => <WatchPartyPage />
        }
    ];

    return (
        <>
            {pageComponentsStack.map((PageComp, idx) => (
                <div key={idx} style={{ display: idx === pageComponentsStack.length - 1 ? 'block' : 'none' }}>
                    <PageComp />
                </div>
            ))}
        </>
    );
}

export const PageIds = {
    homePage: 'homePage',
    mediasListOfCategoriePage: 'mediasOfGenre',
    mediasListPlatformPage: 'mediasOfPlatform',
    mediaPresentationPage: 'mediaPresentationPage',
    watchedMediasListPage: 'watchedMediasListPage',
    bookmarkedMediasListPage: 'bookmarkedMediasListPage',
    researchPage: 'researchPage',
    torrentLinkPage: 'torrentLinkPage',
    watchPartyPage: 'watchPartyPage'
};