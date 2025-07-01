import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import MediasVerticalList from "../components/media/list/MediasVerticalList";
import { mediasInfoApi } from "../services/api";
import AppMode from "../services/appMode";

export default function MediaListOfCategoriePage({ type, onMediaClick }) {
    const { genre, platform } = useParams();
    const categoryId   = type === 'genre' ? genre : platform;
    const rawName      = type === 'genre' ? genre : platform;
    const categoryName = rawName
        ? rawName.charAt(0).toUpperCase() + rawName.slice(1)
        : '';

    const [medias, setMedias] = useState([]);
    const [pageIndex, setPageIndex] = useState(1);

    const [searchInProgress, setSearchInProgress] = useState(false);
    const [moreButtonVisible, setMoreButtonVisible] = useState(false);

    // reset when category changes
    useEffect(() => {
        setMedias([]);
        setPageIndex(1);
    }, [categoryId, type]);

    // fetch when categoryId or pageIndex changes
    useEffect(() => {
        const fetch = async () => {
            setSearchInProgress(true);
            setMoreButtonVisible(false);

            let list = [];
            if (type === 'genre') {
                list = await mediasInfoApi.getMediasByGenre(categoryId, pageIndex);
            } else {
                list = await mediasInfoApi.getMediasByPlatform(categoryId, pageIndex);
            }

            setSearchInProgress(false);
            if (list && list.length > 0) {
                setMoreButtonVisible(true);
                setMedias(prev => [...prev, ...list]);
            }
        };
        if (categoryId) fetch();
    }, [categoryId, pageIndex, type]);

    return (
        <MediasVerticalList
            title={`${categoryName} ${AppMode.getActiveMode().label.toLowerCase()}`}
            onMediaClick={onMediaClick}
            moreButtonVisible={moreButtonVisible}
            loadingProgressVisible={searchInProgress}
            onMoreButtonClick={() => setPageIndex(prev => prev + 1)}
            medias={medias} />
    );
}
