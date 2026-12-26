"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var fetch_1 = require("@libs/fetch");
var cheerio_1 = require("cheerio");
var novelStatus_1 = require("@libs/novelStatus");
var SITE_HOST = /^(?:www\.)?animecenterbr\.com$/i;
// The A-Z index is one long page: it is split into pages of this size.
var PAGE_SIZE = 24;
// Index entries are followed by "(Finalizado)" when the translation is over.
var FINISHED = /\(\s*finalizado\s*\)/i;
// "Light Novel – Português (PT-BR)" and similar suffixes of the post titles.
var TITLE_SUFFIX = /\s+[–—-]\s+(?:(?:light |web )?novel\s+[–—-]\s+)?portugu[eê]s.*$/i;
var VOLUME = /^\s*(?:volume|vol\.?)\s*(\d+(?:[.,]\d+)?)/i;
var CHAPTER_NUMBER = /^\s*cap[ií]tulos?\s+(\d+(?:[.,]\d+)?)/i;
// Slugs of novel pages (the chapter lists link to other novels as well).
var NOVEL_PAGE_SLUG = /(?:^|-)(?:portugues-pt-br|pt-br-portugues|light-novel-pt-br|light-novel-portugues)$/;
var SUPPORT_NOTICE = /^\s*apoie o site/i;
var SINOPSE = /^\s*(?:sinopse|sobre)\s*:\s*/i;
var REST_LATEST = '/wp-json/wp/v2/posts?categories=26&orderby=date&order=desc&_embed=wp:featuredmedia&_fields=link,title,_embedded';
var AnimeCenterBR = /** @class */ (function () {
    function AnimeCenterBR() {
        var _this = this;
        this.id = 'animecenterbr';
        this.name = 'Anime Center BR';
        this.site = 'https://animecenterbr.com';
        this.icon = 'src/pt-br/animecenterbr/icon.png';
        this.version = '1.0.1';
        this.resolveUrl = function (path) { return new URL(path, _this.site).href; };
    }
    AnimeCenterBR.prototype.request = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw Object.assign(new Error("Anime Center BR: HTTP ".concat(response.status, ".")), { status: response.status });
                        }
                        return [2 /*return*/, response];
                }
            });
        });
    };
    AnimeCenterBR.prototype.cleanText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    /**
     * Converts a link into a site-relative path (`/slug/`). Returns undefined for
     * other sites, the home page, anchors and non-content areas of the site.
     */
    AnimeCenterBR.prototype.sitePath = function (href) {
        if (!href)
            return undefined;
        var url;
        try {
            url = new URL(href, this.site);
        }
        catch (_a) {
            return undefined;
        }
        if (!SITE_HOST.test(url.hostname))
            return undefined;
        var segments = url.pathname.split('/').filter(Boolean);
        if (segments.length !== 1 ||
            /^(?:category|tag|page|wp-)/.test(segments[0])) {
            return undefined;
        }
        return "/".concat(segments[0], "/");
    };
    /**
     * The "LIGHT NOVELS" page is the site's catalogue: an A-Z index with one
     * list per initial letter.
     */
    AnimeCenterBR.prototype.catalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, novels, seen;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request("".concat(this.site, "/light-novels-2/"))];
                    case 1: return [4 /*yield*/, (_b.sent()).text()];
                    case 2:
                        $ = _a.apply(void 0, [_b.sent()]);
                        novels = [];
                        seen = new Set();
                        $('h1')
                            .filter(function (_, el) { return /^(?:0-9|[A-Z])$/i.test($(el).text().trim()); })
                            .next('ul')
                            .children('li')
                            .each(function (_, item) {
                            var link = $(item).find('a[href]').first();
                            var path = _this.sitePath(link.attr('href'));
                            var name = _this.cleanText(link.text());
                            if (!path || !name || seen.has(path))
                                return;
                            seen.add(path);
                            novels.push({
                                name: name,
                                path: path,
                                finished: FINISHED.test($(item).text()),
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    AnimeCenterBR.prototype.page = function (novels, pageNo) {
        var from = (Math.max(pageNo, 1) - 1) * PAGE_SIZE;
        return novels
            .slice(from, from + PAGE_SIZE)
            .map(function (_a) {
            var name = _a.name, path = _a.path, cover = _a.cover;
            return ({ name: name, path: path, cover: cover });
        });
    };
    /** Novels in the "Light Novels" category, most recently added first. */
    AnimeCenterBR.prototype.latestNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var response, posts, novels, _i, posts_1, post, path, name_1;
            var _a, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)("".concat(this.site).concat(REST_LATEST, "&per_page=").concat(PAGE_SIZE, "&page=").concat(pageNo))];
                    case 1:
                        response = _e.sent();
                        // WordPress answers a page past the last one with HTTP 400.
                        if (response.status === 400 || response.status === 404)
                            return [2 /*return*/, []];
                        if (!response.ok) {
                            throw new Error("Anime Center BR: HTTP ".concat(response.status, "."));
                        }
                        return [4 /*yield*/, response.json()];
                    case 2:
                        posts = _e.sent();
                        novels = [];
                        for (_i = 0, posts_1 = posts; _i < posts_1.length; _i++) {
                            post = posts_1[_i];
                            path = this.sitePath(post.link);
                            name_1 = this.cleanText((0, cheerio_1.load)(((_a = post.title) === null || _a === void 0 ? void 0 : _a.rendered) || '')
                                .text()
                                .replace(TITLE_SUFFIX, ''));
                            if (!path || !name_1)
                                continue;
                            novels.push({
                                name: name_1,
                                path: path,
                                cover: (_d = (_c = (_b = post._embedded) === null || _b === void 0 ? void 0 : _b['wp:featuredmedia']) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.source_url,
                            });
                        }
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    AnimeCenterBR.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var _c;
            var showLatestNovels = _b.showLatestNovels;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        // The site has no popularity ranking: browsing is its A-Z catalogue.
                        if (showLatestNovels)
                            return [2 /*return*/, this.latestNovels(pageNo)];
                        _c = this.page;
                        return [4 /*yield*/, this.catalogue()];
                    case 1: return [2 /*return*/, _c.apply(this, [_d.sent(), pageNo])];
                }
            });
        });
    };
    AnimeCenterBR.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var tokens, novels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        tokens = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                        if (!tokens.length)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        novels = _a.sent();
                        return [2 /*return*/, this.page(novels.filter(function (novel) {
                                var name = novel.name.toLowerCase();
                                return tokens.every(function (token) { return name.includes(token); });
                            }), pageNo)];
                }
            });
        });
    };
    /**
     * Returns the part of the page that belongs to the post itself: everything
     * before the share buttons (what follows is related posts and comments).
     */
    AnimeCenterBR.prototype.postBody = function ($) {
        var article = $('article.single').first();
        var body = article.length ? article : $('article').first();
        var share = body.find('.post-share').first();
        share.nextAll().remove();
        share.remove();
        body.find('script, style, noscript, iframe, ins, form').remove();
        return body;
    };
    AnimeCenterBR.prototype.coverIfReachable = function (src) {
        return __awaiter(this, void 0, void 0, function () {
            var url, response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        // Most of the older uploads of the site were deleted: only use the
                        // picture when it can still be loaded.
                        if (!src || src.startsWith('data:'))
                            return [2 /*return*/, undefined];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        url = new URL(src, this.site).href;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { method: 'HEAD' })];
                    case 2:
                        response = _b.sent();
                        return [2 /*return*/, response.ok ? url : undefined];
                    case 3:
                        _a = _b.sent();
                        return [2 /*return*/, undefined];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    AnimeCenterBR.prototype.status = function (label, finished) {
        var text = (label || '').toLowerCase();
        if (/finaliz|complet/.test(text))
            return novelStatus_1.NovelStatus.Completed;
        if (/andamento|lançamento|ativo/.test(text))
            return novelStatus_1.NovelStatus.Ongoing;
        if (/hiato|pausad/.test(text))
            return novelStatus_1.NovelStatus.OnHiatus;
        if (/cancel|abandon|dropad/.test(text))
            return novelStatus_1.NovelStatus.Cancelled;
        return finished ? novelStatus_1.NovelStatus.Completed : novelStatus_1.NovelStatus.Unknown;
    };
    AnimeCenterBR.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, body, selfPath, name, catalogue, listed, otherNovels, details, genres, chapters, seen, volume, hasVolumes, paragraphs, inSynopsis, _i, _b, el, block, text;
            var _c;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request(this.resolveUrl(novelPath))];
                    case 1: return [4 /*yield*/, (_d.sent()).text()];
                    case 2:
                        $ = _a.apply(void 0, [_d.sent()]);
                        body = this.postBody($);
                        selfPath = this.sitePath(novelPath) || novelPath;
                        name = this.cleanText($('h1.title').first().text()).replace(TITLE_SUFFIX, '') ||
                            this.cleanText(body.find('h2, h3').first().text()) ||
                            'Untitled';
                        return [4 /*yield*/, this.catalogue().catch(function () { return []; })];
                    case 3:
                        catalogue = _d.sent();
                        listed = catalogue.find(function (novel) { return novel.path === selfPath; });
                        otherNovels = new Set(catalogue.map(function (novel) { return novel.path; }));
                        details = {};
                        body.find('li').each(function (_, item) {
                            var label = _this.cleanText($(item).children('strong').first().text());
                            if (!label || !label.endsWith(':'))
                                return;
                            var value = _this.cleanText($(item).text().replace($(item).children('strong').first().text(), ''));
                            if (value)
                                details[label.slice(0, -1).toLowerCase()] = value;
                        });
                        genres = (details['gêneros'] || details['gênero'] || '')
                            .replace(/\.$/, '')
                            .trim();
                        chapters = [];
                        seen = new Set([selfPath]);
                        volume = '';
                        hasVolumes = false;
                        body.children().each(function (_, el) {
                            var block = $(el);
                            var links = block.is('a') ? block : block.find('a[href]');
                            if (!links.length) {
                                var text = _this.cleanText(block.text());
                                var match = text.length < 250 ? VOLUME.exec(text) : null;
                                if (match) {
                                    volume = "Volume ".concat(match[1]);
                                    hasVolumes = true;
                                }
                                return;
                            }
                            links.each(function (_, link) {
                                var _a;
                                var path = _this.sitePath($(link).attr('href'));
                                var text = _this.cleanText($(link).text());
                                if (!path || !text || seen.has(path))
                                    return;
                                if (otherNovels.has(path) || NOVEL_PAGE_SLUG.test(path.slice(1, -1))) {
                                    return;
                                }
                                seen.add(path);
                                var number = (_a = CHAPTER_NUMBER.exec(text)) === null || _a === void 0 ? void 0 : _a[1];
                                chapters.push({
                                    name: volume && !VOLUME.test(text) ? "".concat(volume, " \u2013 ").concat(text) : text,
                                    path: path,
                                    chapterNumber: number ? Number(number.replace(',', '.')) : undefined,
                                });
                            });
                        });
                        if (hasVolumes) {
                            // Chapter numbers restart in every volume: keep the site's order.
                            chapters.forEach(function (chapter) { return delete chapter.chapterNumber; });
                        }
                        if (!chapters.length) {
                            throw new Error('Anime Center BR: no chapters are hosted on the site for this novel (it only links to downloads).');
                        }
                        paragraphs = [];
                        inSynopsis = false;
                        for (_i = 0, _b = body.children().toArray(); _i < _b.length; _i++) {
                            el = _b[_i];
                            block = $(el);
                            text = this.cleanText(block.text());
                            if (!inSynopsis) {
                                if (block.is('p') && SINOPSE.test(text)) {
                                    inSynopsis = true;
                                    paragraphs.push(text.replace(SINOPSE, ''));
                                }
                                continue;
                            }
                            if (!block.is('p') ||
                                !text ||
                                SUPPORT_NOTICE.test(text) ||
                                block.find('a[href], img').length) {
                                break;
                            }
                            paragraphs.push(text);
                        }
                        _c = {
                            path: novelPath,
                            name: name
                        };
                        return [4 /*yield*/, this.coverIfReachable(body.find('img[src]').attr('src'))];
                    case 4: return [2 /*return*/, (_c.cover = _d.sent(),
                            _c.author = details['autor'],
                            _c.genres = genres || undefined,
                            _c.status = this.status(details['status'], listed === null || listed === void 0 ? void 0 : listed.finished),
                            _c.summary = paragraphs.filter(Boolean).join('\n\n') || undefined,
                            _c.chapters = chapters,
                            _c)];
                }
            });
        });
    };
    AnimeCenterBR.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, body, chapter;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request(this.resolveUrl(chapterPath))];
                    case 1: return [4 /*yield*/, (_c.sent()).text()];
                    case 2:
                        $ = _a.apply(void 0, [_c.sent()]);
                        body = this.postBody($);
                        body
                            .find('.adsbygoogle, [id^="denakop-ad"], nav, .post-navigation')
                            .remove();
                        // Ad slots leave empty wrappers behind.
                        body.find('div').each(function (_, el) {
                            if (!$(el).text().trim() && !$(el).find('img').length)
                                $(el).remove();
                        });
                        chapter = ((_b = body.html()) === null || _b === void 0 ? void 0 : _b.trim()) || '';
                        // The illustration pages of a volume have pictures and almost no text.
                        if (this.cleanText(body.text()).length < 100 && !body.find('img').length) {
                            throw new Error('Anime Center BR: no readable chapter text found.');
                        }
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    return AnimeCenterBR;
}());
exports.default = new AnimeCenterBR();
