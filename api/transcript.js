// ../../../../tmp/node_modules/youtube-transcript-plus/dist/youtube-transcript-plus.mjs
function __awaiter(thisArg, _arguments, P, generator) {
  function adopt(value) {
    return value instanceof P ? value : new P(function(resolve) {
      resolve(value);
    });
  }
  return new (P || (P = Promise))(function(resolve, reject) {
    function fulfilled(value) {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    }
    function rejected(value) {
      try {
        step(generator["throw"](value));
      } catch (e) {
        reject(e);
      }
    }
    function step(result) {
      result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
    }
    step((generator = generator.apply(thisArg, _arguments || [])).next());
  });
}
var DEFAULT_USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var MAX_VIDEO_INPUT_LENGTH = 2048;
var RE_YOUTUBE = /(?:v=|\/|v\/|embed\/|watch\?.*v=|youtu\.be\/|\/v\/|e\/|watch\?.*vi?=|\/embed\/|\/v\/|vi?\/|watch\?.*vi?=|youtu\.be\/|\/vi?\/|\/e\/)([a-zA-Z0-9_-]{11})/i;
var RE_XML_TRANSCRIPT = /<text start="([^"]*)" dur="([^"]*)">([^<]*)<\/text>/g;
var YoutubeTranscriptTooManyRequestError = class extends Error {
  constructor() {
    super("YouTube is receiving too many requests from your IP address. Please try again later or use a proxy. If the issue persists, consider reducing the frequency of requests.");
    this.name = "YoutubeTranscriptTooManyRequestError";
  }
};
var YoutubeTranscriptVideoUnavailableError = class extends Error {
  constructor(videoId) {
    super(`The video with ID "${videoId}" is no longer available or has been removed. Please check the video URL or ID and try again.`);
    this.name = "YoutubeTranscriptVideoUnavailableError";
    this.videoId = videoId;
  }
};
var YoutubeTranscriptDisabledError = class extends Error {
  constructor(videoId) {
    super(`Transcripts are disabled for the video with ID "${videoId}". This may be due to the video owner disabling captions or the video not supporting transcripts.`);
    this.name = "YoutubeTranscriptDisabledError";
    this.videoId = videoId;
  }
};
var YoutubeTranscriptNotAvailableError = class extends Error {
  constructor(videoId) {
    super(`No transcripts are available for the video with ID "${videoId}". This may be because the video does not have captions or the captions are not accessible.`);
    this.name = "YoutubeTranscriptNotAvailableError";
    this.videoId = videoId;
  }
};
var YoutubeTranscriptNotAvailableLanguageError = class extends Error {
  constructor(lang, availableLangs, videoId) {
    super(`No transcripts are available in "${lang}" for the video with ID "${videoId}". Available languages: ${availableLangs.join(", ")}. Please try a different language.`);
    this.name = "YoutubeTranscriptNotAvailableLanguageError";
    this.videoId = videoId;
    this.lang = lang;
    this.availableLangs = availableLangs;
  }
};
var YoutubeTranscriptInvalidLangError = class extends Error {
  constructor(lang) {
    super(`Invalid language code "${lang}". Please provide a valid BCP 47 language code (e.g., "en", "fr", "pt-BR").`);
    this.name = "YoutubeTranscriptInvalidLangError";
    this.lang = lang;
  }
};
var YoutubeTranscriptInvalidVideoIdError = class extends Error {
  constructor() {
    super('Invalid YouTube video ID or URL. Please provide a valid video ID or URL. Example: "dQw4w9WgXcQ" or "https://www.youtube.com/watch?v=dQw4w9WgXcQ".');
    this.name = "YoutubeTranscriptInvalidVideoIdError";
  }
};
var RE_VIDEO_ID = /^[a-zA-Z0-9_-]{11}$/;
var RE_BCP47_LANG = /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/;
var XML_ENTITIES = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'"
};
var RE_XML_ENTITY = /&(?:amp|lt|gt|quot|apos|#39);/g;
function decodeXmlEntities(text) {
  return text.replace(RE_XML_ENTITY, (match) => {
    var _a;
    return (_a = XML_ENTITIES[match]) !== null && _a !== void 0 ? _a : match;
  });
}
function retrieveVideoId(videoId) {
  if (RE_VIDEO_ID.test(videoId)) {
    return videoId;
  }
  if (videoId.length > MAX_VIDEO_INPUT_LENGTH) {
    throw new YoutubeTranscriptInvalidVideoIdError();
  }
  const matchId = videoId.match(RE_YOUTUBE);
  if (matchId && matchId.length) {
    return matchId[1];
  }
  throw new YoutubeTranscriptInvalidVideoIdError();
}
function validateLang(lang) {
  if (!RE_BCP47_LANG.test(lang)) {
    throw new YoutubeTranscriptInvalidLangError(lang);
  }
}
function defaultFetch(params) {
  return __awaiter(this, void 0, void 0, function* () {
    const { url, lang, userAgent, method = "GET", body, headers = {}, signal } = params;
    const fetchHeaders = Object.assign(Object.assign({ "User-Agent": userAgent || DEFAULT_USER_AGENT }, lang && { "Accept-Language": lang }), headers);
    const fetchOptions = {
      method,
      headers: fetchHeaders,
      signal
    };
    if (body && method === "POST") {
      fetchOptions.body = body;
    }
    return fetch(url, fetchOptions);
  });
}
function isRetryableStatus(status) {
  return status === 429 || status >= 500 && status <= 599;
}
function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    signal === null || signal === void 0 ? void 0 : signal.throwIfAborted();
    const timer = setTimeout(resolve, ms);
    if (signal) {
      const onAbort = () => {
        clearTimeout(timer);
        reject(signal.reason);
      };
      signal.addEventListener("abort", onAbort, { once: true });
    }
  });
}
function fetchWithRetry(fetchFn, retries, retryDelay, signal) {
  return __awaiter(this, void 0, void 0, function* () {
    for (let attempt = 0; attempt <= retries; attempt++) {
      signal === null || signal === void 0 ? void 0 : signal.throwIfAborted();
      const response = yield fetchFn();
      if (!isRetryableStatus(response.status) || attempt === retries) {
        return response;
      }
      const delay = retryDelay * Math.pow(2, attempt);
      yield sleep(delay, signal);
    }
    throw new Error("Unexpected: retry loop exited without returning");
  });
}
var YoutubeTranscript = class _YoutubeTranscript {
  constructor(config) {
    this.config = config;
  }
  /**
   * Fetch caption tracks and the player response from the Innertube player API.
   * Shared logic used by both fetchTranscript and listLanguages.
   */
  _fetchCaptionTracks(identifier, lang) {
    return __awaiter(this, void 0, void 0, function* () {
      var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
      const userAgent = (_b = (_a = this.config) === null || _a === void 0 ? void 0 : _a.userAgent) !== null && _b !== void 0 ? _b : DEFAULT_USER_AGENT;
      const protocol = ((_c = this.config) === null || _c === void 0 ? void 0 : _c.disableHttps) ? "http" : "https";
      const retries = (_e = (_d = this.config) === null || _d === void 0 ? void 0 : _d.retries) !== null && _e !== void 0 ? _e : 0;
      const retryDelay = (_g = (_f = this.config) === null || _f === void 0 ? void 0 : _f.retryDelay) !== null && _g !== void 0 ? _g : 1e3;
      const signal = (_h = this.config) === null || _h === void 0 ? void 0 : _h.signal;
      const watchUrl = `${protocol}://www.youtube.com/watch?v=${identifier}`;
      const watchFetchParams = { url: watchUrl, lang, userAgent, signal };
      const videoPageResponse = yield fetchWithRetry(() => {
        var _a2;
        return ((_a2 = this.config) === null || _a2 === void 0 ? void 0 : _a2.videoFetch) ? this.config.videoFetch(watchFetchParams) : defaultFetch(watchFetchParams);
      }, retries, retryDelay, signal);
      if (!videoPageResponse.ok) {
        throw new YoutubeTranscriptVideoUnavailableError(identifier);
      }
      const videoPageBody = yield videoPageResponse.text();
      if (videoPageBody.includes('class="g-recaptcha"')) {
        throw new YoutubeTranscriptTooManyRequestError();
      }
      const apiKeyMatch = videoPageBody.match(/"INNERTUBE_API_KEY":"([^"]+)"/) || videoPageBody.match(/INNERTUBE_API_KEY\\":\\"([^\\"]+)\\"/);
      if (!apiKeyMatch) {
        throw new YoutubeTranscriptNotAvailableError(identifier);
      }
      const apiKey = apiKeyMatch[1];
      const playerEndpoint = `${protocol}://www.youtube.com/youtubei/v1/player?key=${apiKey}`;
      const playerBody = {
        context: {
          client: {
            clientName: "ANDROID",
            clientVersion: "20.10.38"
          }
        },
        videoId: identifier
      };
      const playerFetchParams = {
        url: playerEndpoint,
        method: "POST",
        lang,
        userAgent,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(playerBody),
        signal
      };
      const playerRes = yield fetchWithRetry(() => {
        var _a2;
        return ((_a2 = this.config) === null || _a2 === void 0 ? void 0 : _a2.playerFetch) ? this.config.playerFetch(playerFetchParams) : defaultFetch(playerFetchParams);
      }, retries, retryDelay, signal);
      if (!playerRes.ok) {
        throw new YoutubeTranscriptVideoUnavailableError(identifier);
      }
      const playerJson = yield playerRes.json();
      const tracklist = (_k = (_j = playerJson.captions) === null || _j === void 0 ? void 0 : _j.playerCaptionsTracklistRenderer) !== null && _k !== void 0 ? _k : playerJson.playerCaptionsTracklistRenderer;
      const tracks = tracklist === null || tracklist === void 0 ? void 0 : tracklist.captionTracks;
      const isPlayableOk = ((_l = playerJson.playabilityStatus) === null || _l === void 0 ? void 0 : _l.status) === "OK";
      if (!playerJson.captions || !tracklist) {
        if (isPlayableOk) {
          throw new YoutubeTranscriptDisabledError(identifier);
        }
        throw new YoutubeTranscriptNotAvailableError(identifier);
      }
      if (!Array.isArray(tracks) || tracks.length === 0) {
        throw new YoutubeTranscriptDisabledError(identifier);
      }
      return { tracks, playerJson };
    });
  }
  /**
   * Extract VideoDetails from the Innertube player response.
   */
  _extractVideoDetails(playerJson, identifier) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const raw = playerJson.videoDetails;
    return {
      videoId: (_a = raw === null || raw === void 0 ? void 0 : raw.videoId) !== null && _a !== void 0 ? _a : identifier,
      title: (_b = raw === null || raw === void 0 ? void 0 : raw.title) !== null && _b !== void 0 ? _b : "",
      author: (_c = raw === null || raw === void 0 ? void 0 : raw.author) !== null && _c !== void 0 ? _c : "",
      channelId: (_d = raw === null || raw === void 0 ? void 0 : raw.channelId) !== null && _d !== void 0 ? _d : "",
      lengthSeconds: parseInt((_e = raw === null || raw === void 0 ? void 0 : raw.lengthSeconds) !== null && _e !== void 0 ? _e : "0", 10),
      viewCount: parseInt((_f = raw === null || raw === void 0 ? void 0 : raw.viewCount) !== null && _f !== void 0 ? _f : "0", 10),
      description: (_g = raw === null || raw === void 0 ? void 0 : raw.shortDescription) !== null && _g !== void 0 ? _g : "",
      keywords: (_h = raw === null || raw === void 0 ? void 0 : raw.keywords) !== null && _h !== void 0 ? _h : [],
      thumbnails: (_k = (_j = raw === null || raw === void 0 ? void 0 : raw.thumbnail) === null || _j === void 0 ? void 0 : _j.thumbnails) !== null && _k !== void 0 ? _k : [],
      isLiveContent: (_l = raw === null || raw === void 0 ? void 0 : raw.isLiveContent) !== null && _l !== void 0 ? _l : false
    };
  }
  /**
   * Fetch the transcript for a YouTube video.
   *
   * When `videoDetails` is set to `true` in the config, returns a {@link TranscriptResult}
   * containing both video metadata and transcript segments. Otherwise returns an array of
   * {@link TranscriptSegment} objects.
   *
   * **Note:** The instance method returns a union type because `videoDetails` is set at
   * construction time. For automatic type narrowing, use the static method or the
   * `fetchTranscript` convenience export instead.
   *
   * @param videoId - A YouTube video ID (11 characters) or full YouTube URL.
   * @returns An array of transcript segments, or a TranscriptResult if `videoDetails` is enabled.
   * @throws {@link YoutubeTranscriptInvalidVideoIdError} if the video ID/URL is invalid.
   * @throws {@link YoutubeTranscriptVideoUnavailableError} if the video is unavailable.
   * @throws {@link YoutubeTranscriptDisabledError} if transcripts are disabled.
   * @throws {@link YoutubeTranscriptNotAvailableError} if no transcript is available.
   * @throws {@link YoutubeTranscriptNotAvailableLanguageError} if the requested language is unavailable.
   * @throws {@link YoutubeTranscriptTooManyRequestError} if rate-limited by YouTube.
   */
  fetchTranscript(videoId) {
    return __awaiter(this, void 0, void 0, function* () {
      var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
      const identifier = retrieveVideoId(videoId);
      const lang = (_a = this.config) === null || _a === void 0 ? void 0 : _a.lang;
      if (lang) {
        validateLang(lang);
      }
      const userAgent = (_c = (_b = this.config) === null || _b === void 0 ? void 0 : _b.userAgent) !== null && _c !== void 0 ? _c : DEFAULT_USER_AGENT;
      const includeDetails = ((_d = this.config) === null || _d === void 0 ? void 0 : _d.videoDetails) === true;
      const cache = (_e = this.config) === null || _e === void 0 ? void 0 : _e.cache;
      const cacheTTL = (_f = this.config) === null || _f === void 0 ? void 0 : _f.cacheTTL;
      const cacheKey = includeDetails ? `yt:transcript+details:${identifier}:${lang !== null && lang !== void 0 ? lang : ""}` : `yt:transcript:${identifier}:${lang !== null && lang !== void 0 ? lang : ""}`;
      if (cache) {
        const cached = yield cache.get(cacheKey);
        if (cached) {
          try {
            return JSON.parse(cached);
          } catch (_p) {
          }
        }
      }
      const { tracks, playerJson } = yield this._fetchCaptionTracks(identifier, lang);
      const selectedTrack = lang ? tracks.find((t) => t.languageCode === lang) : tracks[0];
      if (!selectedTrack) {
        const available = tracks.map((t) => t.languageCode).filter(Boolean);
        throw new YoutubeTranscriptNotAvailableLanguageError(lang, available, identifier);
      }
      const transcriptBaseURL = (_g = selectedTrack.baseUrl) !== null && _g !== void 0 ? _g : selectedTrack.url;
      if (!transcriptBaseURL) {
        throw new YoutubeTranscriptNotAvailableError(identifier);
      }
      let transcriptURL = transcriptBaseURL;
      transcriptURL = transcriptURL.replace(/&fmt=[^&]+/, "");
      if ((_h = this.config) === null || _h === void 0 ? void 0 : _h.disableHttps) {
        transcriptURL = transcriptURL.replace(/^https:\/\//, "http://");
      }
      const retries = (_k = (_j = this.config) === null || _j === void 0 ? void 0 : _j.retries) !== null && _k !== void 0 ? _k : 0;
      const retryDelay = (_m = (_l = this.config) === null || _l === void 0 ? void 0 : _l.retryDelay) !== null && _m !== void 0 ? _m : 1e3;
      const signal = (_o = this.config) === null || _o === void 0 ? void 0 : _o.signal;
      const transcriptFetchParams = { url: transcriptURL, lang, userAgent, signal };
      // ReadUp: prefer timed segments when the track exposes word offsets.
      try {
        const target=new URL(transcriptURL)
        target.searchParams.set('fmt','json3')
        const response=yield defaultFetch({...transcriptFetchParams,url:target.href})
        if(response.ok){
          const json=yield response.json()
          const timed=[]
          for(const e of json.events||[]){
            if(!e.segs?.length||!e.dDurationMs)continue
            const text=e.segs.map(x=>x.utf8).join('').trim().replace(/\s+/g,' ')
            if(!text)continue
            const offset=e.tStartMs/1000
            const parts=e.segs.filter(x=>x.utf8.trim())
            const marks=parts.map(x=>offset+(x.tOffsetMs||0)/1000)
            const exact=parts.every((x,i)=>!i||Number.isFinite(x.tOffsetMs))&&marks.length===text.split(' ').length
            timed.push({text,offset,duration:e.dDurationMs/1000,marks:exact?marks:null})
          }
          if(timed.length)return timed
        }
      }catch{}
      const transcriptResponse = yield fetchWithRetry(() => {
        var _a2;
        return ((_a2 = this.config) === null || _a2 === void 0 ? void 0 : _a2.transcriptFetch) ? this.config.transcriptFetch(transcriptFetchParams) : defaultFetch(transcriptFetchParams);
      }, retries, retryDelay, signal);
      if (!transcriptResponse.ok) {
        if (transcriptResponse.status === 429) {
          throw new YoutubeTranscriptTooManyRequestError();
        }
        throw new YoutubeTranscriptNotAvailableError(identifier);
      }
      const transcriptBody = yield transcriptResponse.text();
      const results = [...transcriptBody.matchAll(RE_XML_TRANSCRIPT)];
      const segments = results.map((m) => ({
        text: decodeXmlEntities(m[3]),
        duration: parseFloat(m[2]),
        offset: parseFloat(m[1]),
        lang: lang !== null && lang !== void 0 ? lang : selectedTrack.languageCode
      }));
      if (segments.length === 0) {
        throw new YoutubeTranscriptNotAvailableError(identifier);
      }
      const result = includeDetails ? { videoDetails: this._extractVideoDetails(playerJson, identifier), segments } : segments;
      if (cache) {
        try {
          yield cache.set(cacheKey, JSON.stringify(result), cacheTTL);
        } catch (_q) {
        }
      }
      return result;
    });
  }
  /**
   * List available caption languages for a YouTube video.
   *
   * Queries the Innertube player API to discover what caption tracks exist,
   * without downloading any transcript data.
   *
   * @param videoId - A YouTube video ID (11 characters) or full YouTube URL.
   * @returns An array of available caption track info objects.
   * @throws {@link YoutubeTranscriptInvalidVideoIdError} if the video ID/URL is invalid.
   * @throws {@link YoutubeTranscriptVideoUnavailableError} if the video is unavailable.
   * @throws {@link YoutubeTranscriptDisabledError} if transcripts are disabled.
   * @throws {@link YoutubeTranscriptNotAvailableError} if no captions are available.
   * @throws {@link YoutubeTranscriptTooManyRequestError} if rate-limited by YouTube.
   *
   * @example
   * ```typescript
   * const yt = new YoutubeTranscript();
   * const languages = await yt.listLanguages('dQw4w9WgXcQ');
   * // [
   * //   { languageCode: 'en', languageName: 'English', isAutoGenerated: false },
   * //   { languageCode: 'es', languageName: 'Spanish (auto-generated)', isAutoGenerated: true },
   * // ]
   * ```
   */
  listLanguages(videoId) {
    return __awaiter(this, void 0, void 0, function* () {
      const identifier = retrieveVideoId(videoId);
      const { tracks } = yield this._fetchCaptionTracks(identifier);
      return tracks.map((track) => {
        var _a, _b;
        return {
          languageCode: track.languageCode,
          languageName: (_b = (_a = track.name) === null || _a === void 0 ? void 0 : _a.simpleText) !== null && _b !== void 0 ? _b : track.languageCode,
          isAutoGenerated: track.kind === "asr"
        };
      });
    });
  }
  static fetchTranscript(videoId, config) {
    return __awaiter(this, void 0, void 0, function* () {
      const instance = new _YoutubeTranscript(config);
      return instance.fetchTranscript(videoId);
    });
  }
  /**
   * Static convenience method to list available caption languages without creating an instance.
   *
   * @param videoId - A YouTube video ID (11 characters) or full YouTube URL.
   * @param config - Optional configuration options.
   * @returns An array of available caption track info objects.
   */
  static listLanguages(videoId, config) {
    return __awaiter(this, void 0, void 0, function* () {
      const instance = new _YoutubeTranscript(config);
      return instance.listLanguages(videoId);
    });
  }
};
function fetchTranscript(videoId, config) {
  return YoutubeTranscript.fetchTranscript(videoId, config);
}
var listLanguages = YoutubeTranscript.listLanguages;

// ../../../../tmp/trans/index.js
async function handler(req, res) {
  const id = req.query.id;
  if (req.method !== "GET" || typeof id !== "string" || !/^[-\w]{11}$/.test(id)) return res.status(400).json({});
  const authorization = req.headers.authorization;
  if (!/^Bearer [\w.-]+$/.test(authorization)) return res.status(401).json({});
  try {
    const auth = await fetch("https://klovtvjfvfenhkvifujy.supabase.co/auth/v1/user", { headers: { authorization, apikey: "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-" }, signal: AbortSignal.timeout(4500) });
    if (!auth.ok) return res.status(401).json({});
    const signal = AbortSignal.timeout(12500);
    let rows;
    try {
      rows = await fetchTranscript(id, { lang: "en", signal });
    } catch (e) {
      const lang = e.availableLangs?.find((x) => /^en-/i.test(x));
      if (!lang) throw e;
      rows = await fetchTranscript(id, { lang, signal });
    }
    const cues = [];
    for (const row of rows) {
      const t = Number(row.offset), d = Number(row.duration), s = row.text.replace(/\s+/g, " ").trim();
      if (!s || !Number.isFinite(t + d) || t < 0 || d <= 0) continue;
      const prev = cues.at(-1);
      if (prev && prev[0] === t) {
        prev[2] += " " + s;
        prev[1] = Math.max(prev[1], t + d);
        continue;
      }
      if (prev && prev[0] > t) continue;
      if (prev) prev[1] = Math.min(prev[1], t);
      cues.push([t, t + d, s, "", row.marks||null]);
    }
    if (!cues.length) return res.status(404).json({});
    for(const c of cues)if(c[4]&&(c[4].length!==c[2].split(' ').length||c[4].some((t,i)=>t<c[0]||t>=c[1]||(i&&t<c[4][i-1]))))c[4]=null
    return res.json({ id, cues });
  } catch {
    return res.status(502).json({});
  }
}
export {
  handler as default
};
