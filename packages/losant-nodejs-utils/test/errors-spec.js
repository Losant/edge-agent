import errors from '../src/errors.js';

describe('Node.js Utils Errors', () => {
  it('Validation error', () => {
    const err = errors.Validation({ message: 'Custom validation message' });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('ValidationError');
    err.type.should.equal('Validation');
    err.fullType.should.equal('Validation');
    err.statusCode.should.equal(400);
    err.message.should.equal('Custom validation message');

    const defaultErr = errors.Validation();
    defaultErr.message.should.equal('Validation Error');
    defaultErr.statusCode.should.equal(400);
  });

  it('InvalidType error', () => {
    const err = errors.InvalidType({ title: 'myField', expectedType: 'String', value: 123 });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('InvalidTypeError');
    err.type.should.equal('InvalidType');
    err.title.should.equal('myField');
    err.expectedType.should.equal('String');
    err.actualType.should.equal('Number');
    err.message.should.equal('Type of myField is invalid (expected String but got Number)');
  });

  it('InvalidEnumValue error', () => {
    const err = errors.InvalidEnumValue({ field: 'direction', allowedValues: ['up', 'down'], actualValue: 'sideways' });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('InvalidEnumValueError');
    err.type.should.equal('InvalidEnumValue');
    err.field.should.equal('direction');
    err.allowedValues.should.equal('up/down');
    err.actualValue.should.equal('sideways');
    err.message.should.equal('Unexpected value for field direction (expected one of up/down but got sideways)');
  });

  it('TooLarge error', () => {
    const err = errors.TooLarge({ title: 'payload', size: '10MB', maximum: '5MB' });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('TooLargeError');
    err.type.should.equal('TooLarge');
    err.statusCode.should.equal(413);
    err.message.should.equal('Size of payload (10MB) is greater than maximum allowed (5MB)');
  });

  it('NotFound error', () => {
    const err = errors.NotFound({ title: 'Device' });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('NotFoundError');
    err.type.should.equal('NotFound');
    err.statusCode.should.equal(404);
    err.message.should.equal('Device was not found');
  });

  it('MissingField error', () => {
    const err = errors.MissingField({ title: 'AccessKey' });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('MissingFieldError');
    err.type.should.equal('MissingField');
    err.statusCode.should.equal(400);
    err.message.should.equal('Missing AccessKey');
  });

  it('NodeTimeout error', () => {
    const err = errors.NodeTimeout({ title: 'HTTP' });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('NodeTimeoutError');
    err.type.should.equal('NodeTimeout');
    err.message.should.equal('Timeout running HTTP node');
  });

  it('ExternalStorage error', () => {
    const err = errors.ExternalStorage({
      storage: 's3',
      isServerError: true,
      possibleRegion: 'us-east-1',
      message: 'S3 failed'
    });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('ExternalStorageError');
    err.type.should.equal('ExternalStorage');
    err.statusCode.should.equal(400);
    err.storage.should.equal('s3');
    err.isServerError.should.equal(true);
    err.possibleRegion.should.equal('us-east-1');
    err.message.should.equal('S3 failed');
  });

  it('RustCompilation error', () => {
    const err = errors.RustCompilation();
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('RustCompilationError');
    err.type.should.equal('RustCompilation');
    err.allErrors.should.deepEqual([]);

    const errWithErrors = errors.RustCompilation({ allErrors: ['compile error 1'] });
    errWithErrors.allErrors.should.deepEqual(['compile error 1']);
  });

  it('works with new keyword', () => {
    const err = new errors.GeoError({ message: 'Error calculating coordinate distance.' });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('GeoError');
    err.type.should.equal('Geo');
    err.message.should.equal('Error calculating coordinate distance.');

    const rustErr = new errors.RustCompilation();
    rustErr.should.be.an.instanceOf(Error);
    rustErr.name.should.equal('RustCompilationError');
    rustErr.allErrors.should.deepEqual([]);

    const typeErr = new errors.InvalidType({ title: 'foo', expectedType: 'String', value: 123 });
    typeErr.should.be.an.instanceOf(Error);
    typeErr.name.should.equal('InvalidTypeError');
  });
});
