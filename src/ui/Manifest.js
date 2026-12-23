// Small silhouettes match the four physical meshes on the ship.
const glyphs = [
  '<rect x="12" y="4" width="20" height="36" rx="5" fill="#d5e2f0"/><path stroke="#edaf36" stroke-width="4" d="M12 10h20M12 34h20"/><path stroke="#435b78" stroke-width="2" d="M12 15h20M12 20h20M12 25h20M12 30h20"/>',
  '<rect x="5" y="5" width="34" height="34" rx="4" fill="none" stroke="#7c93ae" stroke-width="4"/><circle cx="22" cy="22" r="13" fill="none" stroke="#ffbb51" stroke-width="3"/><circle cx="22" cy="22" r="9" fill="#cce6fc"/>',
  '<path fill="#799abe" d="M4 13h36v25H4zM8 6h10v7H8zM26 6h10v7H26z"/><path stroke="#d5ebfe" stroke-width="2" d="M9 13v25M15 13v25M21 13v25M27 13v25M33 13v25"/><path stroke="#ff9050" stroke-width="4" d="M3 19h38M3 32h38"/>',
  '<path fill="#cee1f7" d="M28 2h4v12h-4zM25 8h10v8H25z"/><rect fill="#e6a123" x="4" y="14" width="36" height="25" rx="3"/><path stroke="#ffdf7e" stroke-width="2" d="M12 15l-2 23M19 15l-2 23M26 15l-2 23M33 15l-2 23"/>',
];
export function manifest(hardware) {
  return (
    "<small>Parts Manifest</small><div>" +
    hardware.parts
      .map((part, i) => {
        const state = part.installed
          ? "installed"
          : hardware.belt.includes(part)
            ? "full"
            : "missing";
        return (
          '<span class="' +
          state +
          '" aria-label="' +
          part.key +
          " " +
          part.name +
          " " +
          state +
          '"><svg viewBox="0 0 44 44">' +
          glyphs[i] +
          "</svg><kbd>" +
          part.key +
          "</kbd></span>"
        );
      })
      .join("") +
    "</div>"
  );
}
