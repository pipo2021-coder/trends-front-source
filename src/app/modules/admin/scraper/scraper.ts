export interface Scraper {
    name: string;
    hashtags: string[];
    searchQueries: string[];
    resultsPerPage: number;
    videoSearchSorting: string;
    videoSearchDateFilter: string;
    commentsPerPost: number;
    excludePinnedPosts: boolean;
    minLikes: number;
    maxVideosPerAuthor: number;
    searchSection: string;
    proxyCountryCode?: string;
    oldestPostDateUnified?: string;
    cronjob?: boolean;
}
