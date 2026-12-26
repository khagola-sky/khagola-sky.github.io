import type { Page } from '@playwright/test';

/**
 * Leaves the 3D picture blank, for tests that look only at words, buttons and names.
 * Machines without a graphics card take seconds to draw each view of the cosmos. Call it before the page loads.
 */
export const undrawn = (page: Page) => page.addInitScript(() => {
  const black = function (this: WebGLRenderingContext) {
    this.clearColor(0, 0, 0, 1);
    this.clear(this.COLOR_BUFFER_BIT);
  };
  WebGLRenderingContext.prototype.drawArrays = black;
  WebGLRenderingContext.prototype.drawElements = black;
});
