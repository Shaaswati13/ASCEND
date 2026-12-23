// The standalone edition embeds the same JPEGs that Vite serves from public/.
export const asset = (path) => window.ASCEND_IMAGES?.[path] ?? path;
