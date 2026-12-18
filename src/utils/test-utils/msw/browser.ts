import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';
import { barrierHandler } from './request-barrier';

export const worker = setupWorker(...handlers, barrierHandler);
