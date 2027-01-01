import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';

// The default of 1 second is too short on a busy computer or CI server
configure({ asyncUtilTimeout: 5000 });

// jsdom has no layout, but the article editor measures its text
Range.prototype.getClientRects = () => [];
Range.prototype.getBoundingClientRect = () => new DOMRect();
