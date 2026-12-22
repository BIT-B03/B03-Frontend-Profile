/**
 * Public file/image endpoints (per backend contract):
 * - GET /api/userPublic/avatars/<filename>
 * - GET /api/userPublic/display/<filename>
 * - GET /api/projectPublic/previews/<filename>
 * - GET /api/projectPublic/thumbnails/<filename>
 *
 * NOTE:
 * Backend responses in the wild may still return legacy values like:
 * - "/static/uploads/avatars/<file>" or "uploads/avatars/<file>"
 * - plain filenames like "21_abc.jpg"
 *
 * This helper normalizes those values into the valid /api/* endpoints.
 */

const ASSET_API_BASE = import.meta.env.VITE_ASSET_API_BASE || "/api";

const stripQueryAndHash = (value) => {
    const s = String(value);
    const q = s.indexOf('?');
    const h = s.indexOf('#');
    const end = Math.min(q === -1 ? s.length : q, h === -1 ? s.length : h);
    return s.slice(0, end);
};

const pickFilename = (value) => {
    if (!value) return "";
    const str = stripQueryAndHash(value);
    const parts = str.split("/").filter(Boolean);
    return parts.length ? parts[parts.length - 1] : str;
};

const ASSET_KIND_TO_PREFIX = {
    avatar: "/userPublic/avatars",
    display: "/userPublic/display",
    preview: "/projectPublic/previews",
    thumbnail: "/projectPublic/thumbnails",
};

const inferAssetKindFromPath = (raw) => {
    if (!raw) return null;
    const s = String(raw).toLowerCase();
    if (s.includes("/avatars/") || s.includes("uploads/avatars/") || s.includes("userpublic/avatars/")) return "avatar";
    if (s.includes("/display/") || s.includes("uploads/display/") || s.includes("userpublic/display/")) return "display";
    if (s.includes("/previews/") || s.includes("uploads/previews/") || s.includes("projectpublic/previews/")) return "preview";
    if (s.includes("/thumbnails/") || s.includes("uploads/thumbnails/") || s.includes("projectpublic/thumbnails/")) return "thumbnail";
    return null;
};

const ensureLeadingSlash = (s) => (s.startsWith("/") ? s : `/${s}`);

const buildPublicAssetUrl = (kind, filenameOrPath) => {
    if (!filenameOrPath) return null;

    const raw = String(filenameOrPath);

    // passthrough absolute URL
    if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;

    // passthrough if already routed via /api
    if (raw.startsWith("/api/")) return raw;
    if (raw.startsWith("api/")) return `/${raw}`;

    // If backend returns a path without /api prefix
    if (
        raw.startsWith("/userPublic/") ||
        raw.startsWith("/projectPublic/") ||
        raw.startsWith("/admin/")
    ) {
        return `${ASSET_API_BASE}${raw}`;
    }
    if (
        raw.startsWith("userPublic/") ||
        raw.startsWith("projectPublic/") ||
        raw.startsWith("admin/")
    ) {
        return `${ASSET_API_BASE}/${raw}`;
    }
    const inferredKind = inferAssetKindFromPath(raw);
    const finalKind = inferredKind || kind;
    const prefix = ASSET_KIND_TO_PREFIX[finalKind] || ASSET_KIND_TO_PREFIX[kind];
    if (!prefix) return null;

    const filename = pickFilename(raw);
    if (!filename) return null;

    return `${ASSET_API_BASE}${ensureLeadingSlash(prefix)}/${encodeURIComponent(filename)}`;
};

// Build avatar image URL from filename/path returned by API
export const getAvatarImageUrl = (filename) => {
    return buildPublicAssetUrl('avatar', filename);
};

// Build preview image URL from filename/path returned by API
export const getProjectPreviewImageUrl = (filename) => {
    return buildPublicAssetUrl('preview', filename);
};

// Build thumbnail image URL from filename/path returned by API
export const getProjectThumbnailImageUrl = (filename) => {
    return buildPublicAssetUrl('thumbnail', filename);
};

export const getMemberDisplayPublicUrl = (filename) => {
    return buildPublicAssetUrl('display', filename);
};
