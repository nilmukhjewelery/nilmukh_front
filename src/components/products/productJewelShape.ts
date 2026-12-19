/** Faceted jewel cut — sharp clipped corners (matches ProductCard). */
export const PRODUCT_JEWEL_SHAPE =
  "[clip-path:polygon(0_10px,10px_0,calc(100%-10px)_0,100%_10px,100%_calc(100%-10px),calc(100%-10px)_100%,10px_100%,0_calc(100%-10px))]";

/** Medium facet for CTAs / controls (~40–48px tall). */
export const PRODUCT_JEWEL_SHAPE_MD =
  "[clip-path:polygon(0_6px,6px_0,calc(100%-6px)_0,100%_6px,100%_calc(100%-6px),calc(100%-6px)_100%,6px_100%,0_calc(100%-6px))]";

/** Smaller facet for thumbnails / compact controls. */
export const PRODUCT_JEWEL_SHAPE_SM =
  "[clip-path:polygon(0_4px,4px_0,calc(100%-4px)_0,100%_4px,100%_calc(100%-4px),calc(100%-4px)_100%,4px_100%,0_calc(100%-4px))]";

/** Shallow facet for short filter chips and compact buttons. */
export const PRODUCT_JEWEL_SHAPE_XS =
  "[clip-path:polygon(0_3px,3px_0,calc(100%-3px)_0,100%_3px,100%_calc(100%-3px),calc(100%-3px)_100%,3px_100%,0_calc(100%-3px))]";

/**
 * Bottom-edge jewel cut only — top stays flush (sticky header).
 * Cuts lower-left + lower-right like the product card corners.
 */
export const HEADER_BOTTOM_JEWEL_SHAPE =
  "[clip-path:polygon(0_0,100%_0,100%_calc(100%-10px),calc(100%-10px)_100%,10px_100%,0_calc(100%-10px))]";
