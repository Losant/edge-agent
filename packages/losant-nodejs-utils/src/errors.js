import { type } from 'omnibelt';

// http response code reference:
// 400 BAD REQUEST              401 UNAUTHORIZED                    402 PAYMENT REQUIRED
// 403 FORBIDDEN                404 NOT FOUND                       405 METHOD NOT ALLOWED
// 406 NOT ACCEPTABLE           407 PROXY AUTHENTICATION REQUIRED   408 REQUEST TIMEOUT
// 409 CONFLICT                 410 GONE                            411 LENGTH REQUIRED
// 412 PRECONDITION FAILED      413 REQUEST ENTITY TOO LARGE        414 REQUEST URI TOO LONG
// 415 UNSUPPORTED MEDIA TYPE   416 REQUEST RANGE NOT SATISFIABLE   417 EXPECTATION FAILED
// 429 TOO MANY REQUESTS
//
// 500 INTERNAL SERVER ERROR    501 NOT IMPLEMENTED                 502 BAD GATEWAY
// 503 SERVICE UNAVAILABLE      504 GATEWAY TIMEOUT                 505 HTTP VERSION NOT SUPPORTED

const createError = (errorType) => {
  const result = new Error();
  result.name = `${errorType}Error`;

  Object.defineProperty(result, 'type', {
    value: errorType,
    enumerable: true,
    writable: true,
    configurable: true
  });

  return result;
};

const createTypedError = (defaults) => {
  const { type: errorType, message: defaultMessage, ...restDefaults } = defaults;
  return function(opts = {}) {
    const result = createError(errorType);
    result.fullType = opts.fullType || opts.type || errorType;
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

const invalidType = createTypedError({
  type: 'InvalidType',
  message: ({ title = '', expectedType = '', actualType = '' }) =>
    `Type of ${title} is invalid (expected ${expectedType} but got ${actualType})`
});

const invalidEnumValue = createTypedError({
  type: 'InvalidEnumValue',
  message: ({ field = '', allowedValues = '', actualValue = '' }) =>
    `Unexpected value for field ${field} (expected one of ${allowedValues} but got ${actualValue})`
});

const rustCompilation = createTypedError({
  type: 'RustCompilation',
  message: 'Rust Compilation Error',
  statusCode: 400
});

export default {
  InvalidType: function(args = {}) {
    const { value, ...restArgs } = args;
    return invalidType({
      ...restArgs,
      actualType: type(value)
    });
  },

  InvalidEnumValue: function(args = {}) {
    const { allowedValues = [], ...restArgs } = args;
    return invalidEnumValue({
      ...restArgs,
      allowedValues: allowedValues.join('/')
    });
  },

  InvalidJsonTemplate: createTypedError({
    type: 'InvalidJson',
    message: ({ title = '' }) => `${title} template did not render to valid JSON`,
    statusCode: 400
  }),

  InvalidJsonSource: createTypedError({
    type: 'InvalidJson',
    message: ({ title = '' }) => `Source did not contain valid JSON: ${title}`
  }),

  InvalidYamlSource: createTypedError({
    type: 'InvalidYaml',
    message: ({ title = '' }) => `Source did not contain valid YAML: ${title}`
  }),

  AuthenticationError: createTypedError({
    type: 'Authentication',
    message: ({ title = '' }) => `Authorization credentials are missing or invalid for node: ${title}`
  }),

  InfiniteLoop: createTypedError({
    type: 'InfiniteLoop',
    message: ({ title = '' }) => `Workflow Reentrant Loop For ${title}`
  }),

  MissingField: createTypedError({
    type: 'MissingField',
    message: ({ title = '' }) => `Missing ${title}`,
    statusCode: 400
  }),

  SlackError: createTypedError({
    type: 'Slack',
    message: 'Slack Error'
  }),

  AWSLambdaError: createTypedError({
    type: 'AWSLambda',
    message: 'AWSLambda Error'
  }),

  GeoError: createTypedError({
    type: 'Geo',
    message: 'Geo Error'
  }),

  TooLarge: createTypedError({
    type: 'TooLarge',
    message: ({ title = '', size = '', maximum = '' }) =>
      `Size of ${title} (${size}) is greater than maximum allowed (${maximum})`,
    statusCode: 413
  }),

  NodeTimeout: createTypedError({
    type: 'NodeTimeout',
    message: ({ title = '' }) => `Timeout running ${title} node`
  }),

  FlowTimeout: createTypedError({
    type: 'FlowTimeout',
    message: 'Timeout running workflow'
  }),

  CustomNodeTimeout: createTypedError({
    type: 'CustomNodeTimeout',
    message: 'Timeout running custom node'
  }),

  NodeError: createTypedError({
    type: 'Node',
    message: 'Error running node'
  }),

  CustomNodeError: createTypedError({
    type: 'CustomNode',
    message: 'Error running custom node'
  }),

  MissingNode: createTypedError({
    type: 'MissingNode',
    message: ({ title = '' }) => `Missing Node ID ${title}`
  }),

  UnknownNodeType: createTypedError({
    type: 'UnknownNodeType',
    message: ({ title = '' }) => `Type ${title} is not a known type of node`
  }),

  WorkflowStorage: createTypedError({
    type: 'WorkflowStorage',
    message: 'Workflow Storage Error',
    statusCode: 400
  }),

  NodeMaxRetryReached: createTypedError({
    type: 'NodeMaxRetryReached',
    message: ({ title = '', times = '' }) => `Attempted to run ${title} ${times} times without success.`
  }),

  BadRequest: createTypedError({
    type: 'BadRequest',
    message: 'Request was malformed',
    statusCode: 400
  }),

  NotFound: createTypedError({
    type: 'NotFound',
    message: ({ title = '' }) => `${title} was not found`,
    statusCode: 404
  }),

  Unauthorized: createTypedError({
    type: 'Unauthorized',
    message: 'Unauthorized',
    statusCode: 401
  }),

  Validation: createTypedError({
    type: 'Validation',
    statusCode: 400,
    message: 'Validation Error'
  }),

  JWTSign: createTypedError({
    type: 'JWTSign',
    message: 'Token could not be signed',
    statusCode: 400
  }),

  ExternalStorage: createTypedError({
    type: 'ExternalStorage',
    message: 'Storage Error',
    statusCode: 400
  }),

  UnsupportedNode: createTypedError({
    type: 'UnsupportedNode',
    statusCode: 405,
    message: 'Node not supported.'
  }),

  UnserializablePayload: createTypedError({
    type: 'UnserializablePayload',
    statusCode: 400,
    message: 'Unserializable payload.'
  }),

  RustCompilation: function({ allErrors = [], ...opts } = {}) {
    return rustCompilation({ allErrors, ...opts });
  },

  // only used in the throw error node
  Thrown: createTypedError({
    type: 'Thrown',
    message: 'Unknown error from ThrowErrorNode'
  }),

  ServiceUnavailable: createTypedError({
    type: 'ServiceUnavailable',
    message: 'Service unavailable',
    statusCode: 503
  })
};
