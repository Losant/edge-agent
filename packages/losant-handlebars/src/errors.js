const createError = (type) => {
  const result = new Error();
  result.name = `${type}Error`;

  Object.defineProperty(result, 'type', {
    value: type,
    enumerable: true,
    writable: true,
    configurable: true
  });

  return result;
};

const createTypedError = (defaults) => {
  const { type, message: defaultMessage, ...restDefaults } = defaults;
  return function(opts = {}) {
    const result = createError(type);
    result.fullType = opts.fullType || opts.type || type;
    Object.assign(result, restDefaults, opts);
    if (!result.fullType) {
      result.fullType = result.type;
    }
    const messageToUse = opts.message || defaultMessage;
    if (typeof messageToUse === 'function') {
      result.message = messageToUse(result);
    } else if (messageToUse) {
      result.message = messageToUse;
    }
    return result;
  };
};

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
