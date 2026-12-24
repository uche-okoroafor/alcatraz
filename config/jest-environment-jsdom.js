// react-scripts 5 ships jest-environment-jsdom 27, which was written for
// jsdom 16. package.json overrides jsdom to 27 to get parse5 >= 8.1.1, so this
// adapts the stock environment to the two jsdom changes that break it.
// Remove this file (and the overrides) once the project moves off Jest 27.
const { VirtualConsole } = require('jsdom');
const JSDOMEnvironment = require('jest-environment-jsdom');

// jsdom 27 renamed VirtualConsole#sendTo to #forwardTo.
if (!VirtualConsole.prototype.sendTo) {
  VirtualConsole.prototype.sendTo = function sendTo(anyConsole) {
    return this.forwardTo(anyConsole);
  };
}

module.exports = class extends JSDOMEnvironment {
  // Same cleanup as the parent, minus redefining window.document as null:
  // that property is no longer configurable, so the parent's teardown throws.
  async teardown() {
    this.fakeTimers?.dispose();
    this.fakeTimersModern?.dispose();

    if (this.global) {
      if (this.errorEventListener) {
        this.global.removeEventListener('error', this.errorEventListener);
      }
      this.global.close();
    }

    this.errorEventListener = null;
    this.global = null;
    this.dom = null;
    this.fakeTimers = null;
    this.fakeTimersModern = null;
  }
};
