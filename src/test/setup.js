// Test setup: adds readable DOM checks such as toBeInTheDocument() to every test.
import "@testing-library/jest-dom/vitest";

// jsdom (the pretend browser the tests run in) cannot scroll, and window.scrollTo only logs
// "Not implemented". The app scrolls to the top on each new screen, so tests use a do-nothing version.
window.scrollTo = () => {};
