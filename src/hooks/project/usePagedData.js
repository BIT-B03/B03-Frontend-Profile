import { useCallback, useEffect, useRef, useState } from 'react';

export default function usePagedData({
    fetchPage,
    currentPage,
    itemsPerPage = 12,
    cacheKeyParts,
    getParams,
    mapItem,
    transformResponse,
    initialExtra = null,
    debounceMs = 0,
    useAbort = false,
    inFlightDedupe = false,
    shouldShowInitialLoading,
    errorMessage,
}) {
    const [items, setItems] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [error, setError] = useState(null);
    const [extra, setExtra] = useState(initialExtra);

    const cacheRef = useRef({ key: '', pages: new Map() });
    const abortControllerRef = useRef(null);
    const inFlightRef = useRef(new Map());
    const itemsRef = useRef(items);
    const extraRef = useRef(extra);
    const optionsRef = useRef(null);

    optionsRef.current = {
        fetchPage,
        getParams,
        mapItem,
        transformResponse,
        useAbort,
        inFlightDedupe,
        shouldShowInitialLoading,
        errorMessage,
    };
    itemsRef.current = items;
    extraRef.current = extra;

    const cacheKey = JSON.stringify(cacheKeyParts);

    const requestWithDedupe = useCallback((params, signal) => {
        const { fetchPage: fetch, useAbort: abort, inFlightDedupe: dedupe } = optionsRef.current;

        if (!dedupe) {
            return abort ? fetch(params, { signal }) : fetch(params);
        }

        const fetchKey = JSON.stringify(params);
        const existing = inFlightRef.current.get(fetchKey);
        if (existing && !existing.signal?.aborted) return existing.promise;

        const entry = { signal };
        entry.promise = (async () => {
            try {
                return await (abort ? fetch(params, { signal }) : fetch(params));
            } finally {
                if (inFlightRef.current.get(fetchKey) === entry) inFlightRef.current.delete(fetchKey);
            }
        })();
        inFlightRef.current.set(fetchKey, entry);
        return entry.promise;
    }, []);

    const prefetchPage = useCallback(async (page, expectedKey) => {
        try {
            if (cacheRef.current.pages.has(page)) return;
            if (cacheRef.current.key !== expectedKey) return;

            const { getParams: getPageParams, mapItem: map, transformResponse: transform } = optionsRef.current;
            const params = getPageParams(page);
            const response = await requestWithDedupe(params);
            const raw = Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [];
            const mapped = raw.map(map);
            const result = transform({
                response,
                mapped,
                previousItems: itemsRef.current,
                previousExtra: extraRef.current,
                isPrefetch: true,
            });

            if (cacheRef.current.key !== expectedKey) return;
            cacheRef.current.pages.set(page, { items: result.items, count: result.count, extra: result.extra });
        } catch {
            // abaikan error prefetch
        }
    }, [requestWithDedupe]);

    const fetchData = useCallback(async () => {
        const {
            getParams: getPageParams,
            mapItem: map,
            transformResponse: transform,
            useAbort: abort,
            shouldShowInitialLoading: showInitial,
            errorMessage: message,
        } = optionsRef.current;

        let signal;

        try {
            if (abort) {
                if (abortControllerRef.current) abortControllerRef.current.abort();
                abortControllerRef.current = new AbortController();
            }
            signal = abort ? abortControllerRef.current.signal : undefined;

            if (cacheRef.current.key !== cacheKey) {
                cacheRef.current.key = cacheKey;
                cacheRef.current.pages = new Map();
            }

            const cached = cacheRef.current.pages.get(currentPage);
            if (cached) {
                setItems(cached.items);
                setTotalCount(typeof cached.count === 'number' ? cached.count : cached.items.length);
                setExtra(cached.extra);
                setError(null);
                setLoading(false);
                setIsTransitioning(false);
                if (abort) abortControllerRef.current = null;
                return;
            }

            if (showInitial({ itemsCount: itemsRef.current.length, cacheSize: cacheRef.current.pages.size })) {
                setLoading(true);
                setIsTransitioning(false);
            } else {
                setLoading(false);
                setIsTransitioning(true);
            }

            const response = await requestWithDedupe(getPageParams(currentPage), signal);
            if (signal?.aborted) return;

            const raw = Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [];
            const mapped = raw.map(map);
            const result = transform({
                response,
                mapped,
                previousItems: itemsRef.current,
                previousExtra: extraRef.current,
                isPrefetch: false,
            });

            cacheRef.current.pages.set(currentPage, { items: result.items, count: result.count, extra: result.extra });
            setItems(result.items);
            setTotalCount(typeof result.count === 'number' ? result.count : result.items.length);
            setExtra(result.extra);
            setError(null);

            const count = typeof result.count === 'number' ? result.count : result.items.length;
            const totalPages = Math.max(1, Math.ceil(count / itemsPerPage));
            const nextPage = currentPage + 1;
            const prevPage = currentPage - 1;

            if (nextPage <= totalPages && !cacheRef.current.pages.has(nextPage)) {
                void prefetchPage(nextPage, cacheKey);
            }
            if (prevPage >= 1 && !cacheRef.current.pages.has(prevPage)) {
                void prefetchPage(prevPage, cacheKey);
            }
        } catch (err) {
            const isCanceled = err?.name === 'AbortError'
                || err?.name === 'CanceledError'
                || err?.code === 'ERR_CANCELED'
                || signal?.aborted;
            if (isCanceled) return;
            setError(message);
            console.error(err);
        } finally {
            setLoading(false);
            setIsTransitioning(false);
            if (abort && abortControllerRef.current?.signal === signal) abortControllerRef.current = null;
        }
    }, [currentPage, cacheKey, itemsPerPage, prefetchPage, requestWithDedupe]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            void fetchData();
        }, debounceMs);

        return () => {
            clearTimeout(timeoutId);
            if (useAbort && abortControllerRef.current) abortControllerRef.current.abort();
        };
    }, [fetchData, debounceMs, useAbort]);

    const refetch = useCallback(() => {
        void fetchData();
    }, [fetchData]);

    return {
        items,
        totalCount,
        loading,
        isTransitioning,
        error,
        extra,
        refetch,
    };
}
