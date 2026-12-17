import { createTypedError } from 'omnibelt';

export default {
  ExpressionError: createTypedError({
    type: 'Expression',
    message: 'Expression Error'
  }),

  InvalidTemplate: createTypedError({
    type: 'InvalidTemplate',
    message: 'Invalid Template'
  }),

  InvalidPayloadPath: createTypedError({
    type: 'InvalidPayloadPath',
    message: ({ path = '' }) => `Invalid Payload Path: ${path}`
  }),

  PayloadPathMismatch: createTypedError({
    type: 'PayloadPathMismatch',
    message: 'Given path is not valid for payload'
  }),

  InvalidView: createTypedError({
    type: 'InvalidView',
    message: 'Invalid View'
  }),

  ViewRenderTimeout: createTypedError({
    type: 'ViewRenderTimeout',
    message: 'Timeout rendering view'
  })
};
