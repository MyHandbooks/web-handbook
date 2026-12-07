export interface ArticlesTree {
    [category: string]: {
        [subcategory: string]: string[];
    };
}

export interface ArticlesSummary {
    [category: string]: {
        [subcategory: string]: string;
    };
}

export interface ArticleLocation {
    category: string;
    subcategory: string;
    name: string;
}

export interface RouteTarget {
    category: string;
    subcategory: string;
    article: string;
}