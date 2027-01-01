import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';

// The default of 1 second is too short on a busy computer or CI server
configure({ asyncUtilTimeout: 5000 });
