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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var fetch_1 = require("@libs/fetch");
var filterInputs_1 = require("@libs/filterInputs");
var cheerio_1 = require("cheerio");
var novelStatus_1 = require("@libs/novelStatus");
var dayjs_1 = __importDefault(require("dayjs"));
var SITE = 'https://blnovels.com';
// Titles used by Cloudflare/bot interstitials; seeing one of these in a
// response means we got a challenge instead of the requested page.
var CHALLENGE_TITLES = [
    'Just a moment...',
    'Attention Required! | Cloudflare',
    'Checking your browser...',
    'One moment please...',
    'Bot Verification',
    'You are being redirected...',
    'Redirecting...',
];
var BlNovels = /** @class */ (function () {
    function BlNovels() {
        this.id = 'blnovels';
        this.name = 'BL Novels';
        this.version = '1.0.1';
        this.icon = 'src/pt-br/blnovels/icon.png';
        this.site = SITE;
        // Browser-like headers — blnovels.com is fronted by Cloudflare and
        // UA-less requests from runner networks can be answered with a bot check.
        this.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
            'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
            Referer: "".concat(SITE, "/"),
        };
        this.resolveUrl = function (path) { return SITE + path; };
        this.filters = {
            'genre[]': {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Gêneros',
                value: [],
                options: [
                    { label: 'Abuso', value: 'abuso' },
                    { label: 'Ação', value: 'acao' },
                    { label: 'Anti-herói', value: 'anti-heroi' },
                    { label: 'Aventura', value: 'aventura' },
                    { label: 'BG', value: 'bg' },
                    { label: 'BL', value: 'bl' },
                    { label: 'Boyslove', value: 'boyslove' },
                    { label: 'Comédia', value: 'comedia' },
                    { label: 'Crime', value: 'crime' },
                    { label: 'Cultivo', value: 'cultivo' },
                    { label: 'Danmei', value: 'danmei' },
                    { label: 'Delulu', value: 'delulu' },
                    { label: 'Detetive', value: 'detetive' },
                    { label: 'Drama', value: 'drama' },
                    { label: 'Escolar', value: 'escolar' },
                    { label: 'Español', value: 'espanol' },
                    { label: 'Fantasia', value: 'fantasia' },
                    { label: 'Ficção Científica', value: 'ficcao-cientifica' },
                    { label: 'Girls Love', value: 'girls-love' },
                    { label: 'GL', value: 'gl' },
                    { label: 'Guideverse', value: 'guideverse' },
                    { label: 'Hardcore', value: 'hardcore' },
                    { label: 'Histórico', value: 'historico' },
                    { label: 'Horror', value: 'horror' },
                    { label: 'Incesto', value: 'incesto' },
                    { label: 'Interestelar', value: 'interestelar' },
                    { label: 'Máfia', value: 'mafia' },
                    { label: 'Mature', value: 'mature' },
                    { label: 'Mistério', value: 'misterio' },
                    { label: 'Moderno', value: 'moderno' },
                    { label: 'Mpreg', value: 'mpreg' },
                    { label: 'Obsessivo', value: 'obsessivo' },
                    { label: 'Omegaverse', value: 'omegaverse' },
                    { label: 'Policial', value: 'policial' },
                    { label: 'Português', value: 'portugues' },
                    { label: 'Prostituição', value: 'prostituicao' },
                    { label: 'Psicológico', value: 'psicologico' },
                    { label: 'Renascimento', value: 'renascimento' },
                    { label: 'Romance', value: 'romance' },
                    { label: 'School Life', value: 'school-life' },
                    { label: 'Shounen', value: 'shounen' },
                    { label: 'Shounen-ai', value: 'shounen-ai' },
                    { label: 'Slice of Life', value: 'slice-of-life' },
                    { label: 'Smut', value: 'smut' },
                    { label: 'Sobrenatural', value: 'sobrenatural' },
                    { label: 'Submissão', value: 'submissao' },
                    { label: 'Supernatural', value: 'supernatural' },
                    { label: 'Suspense', value: 'suspense' },
                    { label: 'Terror', value: 'terror' },
                    { label: 'Thriller', value: 'thriller' },
                    { label: 'Tragédia', value: 'tragedia' },
                    { label: 'Tragedy', value: 'tragedy' },
                    { label: 'Transmigração', value: 'transmigracao' },
                    { label: 'Vingança', value: 'vinganca' },
                    { label: 'Wuxia', value: 'wuxia' },
                    { label: 'Xianxia', value: 'xianxia' },
                    { label: 'Xuanhuan', value: 'xuanhuan' },
                    { label: 'Yakuza', value: 'yakuza' },
                    { label: 'Yaoi', value: 'yaoi' },
                    { label: 'Yuri', value: 'yuri' },
                ],
            },
            op: {
                type: filterInputs_1.FilterTypes.Switch,
                label: 'E (tendo todos os gêneros selecionados)',
                value: false,
            },
            author: {
                type: filterInputs_1.FilterTypes.TextInput,
                label: 'Autor',
                value: '',
            },
            artist: {
                type: filterInputs_1.FilterTypes.TextInput,
                label: 'Artista',
                value: '',
            },
            release: {
                type: filterInputs_1.FilterTypes.TextInput,
                label: 'Ano de Lançado',
                value: '',
            },
            adult: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Conteúdo adulto',
                value: '',
                options: [
                    { label: 'Tudo', value: '' },
                    { label: 'Nenhum conteúdo adulto', value: '0' },
                    { label: 'APENAS CONTEÚDO ADULTO', value: '1' },
                ],
            },
            'status[]': {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Status',
                value: [],
                options: [
                    { label: 'OnGoing', value: 'on-going' },
                    { label: 'Completed', value: 'end' },
                    { label: 'Canceled', value: 'canceled' },
                    { label: 'On Hold', value: 'on-hold' },
                    { label: 'Upcoming', value: 'upcoming' },
                ],
            },
            m_orderby: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Ordem',
                value: '',
                options: [
                    { label: 'Relevância', value: '' },
                    { label: 'Mais recentes', value: 'latest' },
                    { label: 'A-Z', value: 'alphabet' },
                    { label: 'Votos', value: 'rating' },
                    { label: 'Tendências', value: 'trending' },
                    { label: 'Mais Vistas', value: 'views' },
                    { label: 'Novo', value: 'new-manga' },
                ],
            },
        };
    }
    BlNovels.prototype.fetchHtml = function (url_1) {
        return __awaiter(this, arguments, void 0, function (url, options) {
            var res, html, title;
            var _a, _b;
            if (options === void 0) { options = {}; }
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, {
                            headers: this.headers,
                            method: options.method,
                            referrer: options.referrer,
                        })];
                    case 1:
                        res = _c.sent();
                        if (!res.ok) {
                            if (options.allowNotFound && res.status === 404)
                                return [2 /*return*/, ''];
                            // Attach the status so a runner-side block (403/503) surfaces as an
                            // INCONCLUSIVE site block instead of a false "no novels" result.
                            throw Object.assign(new Error("Could not reach site (HTTP ".concat(res.status, ") at ").concat(url)), { status: res.status });
                        }
                        return [4 /*yield*/, res.text()];
                    case 2:
                        html = _c.sent();
                        title = ((_b = (_a = html.match(/<title[^>]*>([^<]*)<\/title>/)) === null || _a === void 0 ? void 0 : _a[1]) === null || _b === void 0 ? void 0 : _b.trim()) || '';
                        if (CHALLENGE_TITLES.includes(title)) {
                            throw new Error("Bot challenge page returned by site (\"".concat(title, "\")"));
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    // WordPress stores covers as `name-WxH.ext` thumbnails; strip the size
    // suffix to use the full-size original (all suffix-stripped URLs checked
    // live returned HTTP 200).
    BlNovels.prototype.coverUrl = function (src) {
        if (!src)
            return undefined;
        if (!/^https?:\/\//.test(src))
            return src;
        if (src === SITE)
            return undefined;
        var stripped = src.replace(/-\d+x\d+(\.\w+)$/, '$1');
        return stripped;
    };
    BlNovels.prototype.toPath = function (url) {
        return url.startsWith(SITE) ? url.slice(SITE.length) : url;
    };
    BlNovels.prototype.parseNovels = function ($) {
        var _this = this;
        var novels = [];
        var seen = new Set();
        $('.manga-title-badges').remove();
        $('.page-item-detail, .c-tabs-item__content').each(function (_, element) {
            var _a;
            var link = $(element).find('.post-title a').first();
            var name = link.text().trim() || $(element).find('.post-title').text().trim();
            var href = link.attr('href') || '';
            if (!name || !href)
                return;
            var path = _this.toPath(href);
            if (seen.has(path))
                return;
            seen.add(path);
            var img = $(element).find('img').first();
            var cover = _this.coverUrl(img.attr('data-src') ||
                ((_a = img.attr('data-srcset')) === null || _a === void 0 ? void 0 : _a.split(' ')[0]) ||
                img.attr('src'));
            novels.push({ name: name, cover: cover, path: path });
        });
        return novels;
    };
    BlNovels.prototype.buildListingUrl = function (pageNo, searchTerm, _a) {
        var filters = _a.filters, showLatestNovels = _a.showLatestNovels;
        var url = "/page/".concat(pageNo, "/?s=");
        if (searchTerm)
            url += encodeURIComponent(searchTerm);
        url += '&post_type=wp-manga';
        if (showLatestNovels)
            url += '&m_orderby=latest';
        var active = filters || this.filters;
        for (var key in active) {
            var value = active[key].value;
            if (Array.isArray(value)) {
                for (var _i = 0, value_1 = value; _i < value_1.length; _i++) {
                    var item = value_1[_i];
                    if (item)
                        url += "&".concat(key, "=").concat(encodeURIComponent(item));
                }
            }
            else if (typeof value === 'boolean') {
                // The site's own advanced-search form submits "1" for the
                // "match ALL selected genres" switch.
                if (value)
                    url += "&".concat(key, "=1");
            }
            else if (value) {
                url += "&".concat(key, "=").concat(encodeURIComponent(String(value)));
            }
        }
        return SITE + url;
    };
    BlNovels.prototype.popularNovels = function (pageNo, options) {
        return __awaiter(this, void 0, void 0, function () {
            var url, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = this.buildListingUrl(pageNo, '', options);
                        return [4 /*yield*/, this.fetchHtml(url, {
                                allowNotFound: pageNo > 1,
                            })];
                    case 1:
                        html = _a.sent();
                        if (!html)
                            return [2 /*return*/, []];
                        return [2 /*return*/, this.parseNovels((0, cheerio_1.load)(html))];
                }
            });
        });
    };
    BlNovels.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var url, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = this.buildListingUrl(pageNo, searchTerm, {
                            filters: this.filters,
                        });
                        return [4 /*yield*/, this.fetchHtml(url, { allowNotFound: true })];
                    case 1:
                        html = _a.sent();
                        if (!html)
                            return [2 /*return*/, []];
                        return [2 /*return*/, this.parseNovels((0, cheerio_1.load)(html))];
                }
            });
        });
    };
    BlNovels.prototype.parseStatus = function (text) {
        if (!text)
            return undefined;
        if (/on\s*-?\s*going/i.test(text))
            return novelStatus_1.NovelStatus.Ongoing;
        if (/complet/i.test(text))
            return novelStatus_1.NovelStatus.Completed;
        if (/cancel/i.test(text))
            return novelStatus_1.NovelStatus.Cancelled;
        if (/hold|hiatus|hiato/i.test(text))
            return novelStatus_1.NovelStatus.OnHiatus;
        if (/upcoming|em breve/i.test(text))
            return novelStatus_1.NovelStatus.Unknown;
        return undefined;
    };
    // Chapter dates render as e.g. `title="15 horas ago"` on the "new" tag
    // anchor (mixed Portuguese unit + English "ago"); older chapters ship an
    // empty placeholder, for which we return null rather than inventing a date.
    BlNovels.prototype.parseReleaseDate = function (raw) {
        if (!raw)
            return null;
        var match = raw.match(/(\d+)\s*([a-záéêíóúãõç]+)/i);
        if (!match)
            return null;
        var amount = parseInt(match[1], 10);
        var unit = match[2].toLowerCase();
        var calendarUnit;
        if (unit.startsWith('seg') || unit.startsWith('second')) {
            calendarUnit = 'second';
        }
        else if (unit.startsWith('min')) {
            calendarUnit = 'minute';
        }
        else if (unit.startsWith('hor') || unit.startsWith('hour')) {
            calendarUnit = 'hour';
        }
        else if (unit.startsWith('dia') || unit.startsWith('day')) {
            calendarUnit = 'day';
        }
        else if (unit.startsWith('sem') || unit.startsWith('week')) {
            calendarUnit = 'week';
        }
        else if (unit.startsWith('month') ||
            unit.startsWith('me') ||
            unit.startsWith('m')) {
            calendarUnit = 'month';
        }
        else if (unit.startsWith('an') || unit.startsWith('year')) {
            calendarUnit = 'year';
        }
        else {
            return null;
        }
        return (0, dayjs_1.default)()
            .subtract(amount, calendarUnit)
            .format('YYYY-MM-DD');
    };
    BlNovels.prototype.parseChapters = function ($) {
        var _this = this;
        var chapters = [];
        var items = $('li.wp-manga-chapter');
        var total = items.length;
        items.each(function (index, element) {
            var link = $(element).find('a').first();
            var href = link.attr('href') || '';
            var name = link.text().replace(/\s+/g, ' ').trim();
            if (!href || !name || href === '#')
                return;
            var releaseRaw = $(element).find('span.chapter-release-date a').attr('title') ||
                $(element).find('span.chapter-release-date').text().trim();
            chapters.push({
                name: name,
                path: _this.toPath(href),
                releaseTime: _this.parseReleaseDate(releaseRaw),
                // The site lists chapters newest first; number them from the oldest
                // chapter and reverse below so the app reads oldest first.
                chapterNumber: total - index,
            });
        });
        return chapters.reverse();
    };
    BlNovels.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var novelUrl, html, $, novel, genres, rating, summaryContainer, paragraphs, chapters, ajaxHtml;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        novelUrl = SITE + novelPath;
                        return [4 /*yield*/, this.fetchHtml(novelUrl)];
                    case 1:
                        html = _a.sent();
                        $ = (0, cheerio_1.load)(html);
                        $('.manga-title-badges').remove();
                        novel = {
                            path: novelPath,
                            name: $('.post-title h1').first().text().trim(),
                            cover: this.coverUrl($('.summary_image img').first().attr('data-src') ||
                                $('.summary_image img').first().attr('src')),
                        };
                        $('.post-content_item').each(function (_, element) {
                            var heading = $(element).find('h5').first().text().trim();
                            if (/^autor/i.test(heading)) {
                                var authors = $(element)
                                    .find('.author-content a')
                                    .map(function (i, el) { return $(el).text().trim(); })
                                    .get()
                                    .filter(Boolean);
                                novel.author = authors.length
                                    ? authors.join(', ')
                                    : $(element).find('.summary-content').first().text().trim();
                            }
                            else if (/^g[eê]nero/i.test(heading)) {
                                var genres = $(element)
                                    .find('.genres-content a')
                                    .map(function (i, el) { return $(el).text().trim(); })
                                    .get()
                                    .filter(Boolean);
                                if (genres.length)
                                    novel.genres = genres.join(',');
                            }
                            else if (/^status/i.test(heading)) {
                                novel.status = _this.parseStatus($(element).find('.summary-content').first().text());
                            }
                            else if (/^artist/i.test(heading)) {
                                novel.artist = $(element)
                                    .find('.summary-content')
                                    .first()
                                    .text()
                                    .trim();
                            }
                        });
                        if (!novel.genres) {
                            genres = $('.genres-content a')
                                .map(function (i, el) { return $(el).text().trim(); })
                                .get()
                                .filter(Boolean);
                            if (genres.length)
                                novel.genres = genres.join(',');
                        }
                        rating = parseFloat($('.post-rating .post-total-rating span.score').first().text().trim());
                        if (!Number.isNaN(rating))
                            novel.rating = rating;
                        summaryContainer = $('div.description-summary div.summary__content').first();
                        paragraphs = summaryContainer
                            .find('p')
                            .map(function (i, el) { return $(el).text().trim(); })
                            .get()
                            .filter(Boolean);
                        novel.summary = paragraphs.length
                            ? paragraphs.join('\n\n')
                            : summaryContainer.text().trim() || undefined;
                        chapters = this.parseChapters($);
                        if (!(chapters.length === 0)) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.fetchHtml("".concat(novelUrl, "ajax/chapters/"), {
                                method: 'POST',
                                referrer: novelUrl,
                            })];
                    case 2:
                        ajaxHtml = _a.sent();
                        if (ajaxHtml)
                            chapters = this.parseChapters((0, cheerio_1.load)(ajaxHtml));
                        _a.label = 3;
                    case 3:
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    BlNovels.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var html, $, content, chapterHtml;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.fetchHtml(SITE + chapterPath)];
                    case 1:
                        html = _b.sent();
                        $ = (0, cheerio_1.load)(html);
                        content = $('.text-left').first();
                        chapterHtml = ((_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim()) || '';
                        if (chapterHtml.length < 200) {
                            throw new Error("Chapter content not found or too short at ".concat(chapterPath));
                        }
                        return [2 /*return*/, chapterHtml];
                }
            });
        });
    };
    return BlNovels;
}());
exports.default = new BlNovels();
