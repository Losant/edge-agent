import errors from '../src/errors.js';

describe('Handlebars Errors', () => {
  it('ExpressionError', () => {
    const err = errors.ExpressionError({ message: 'Custom expression error' });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('ExpressionError');
    err.type.should.equal('Expression');
    err.message.should.equal('Custom expression error');

    const defaultErr = errors.ExpressionError();
    defaultErr.message.should.equal('Expression Error');
  });

  it('InvalidTemplate', () => {
    const err = errors.InvalidTemplate({ message: 'Bad template', details: { line: 1 } });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('InvalidTemplateError');
    err.type.should.equal('InvalidTemplate');
    err.message.should.equal('Bad template');
    err.details.should.deepEqual({ line: 1 });
  });

  it('InvalidPayloadPath', () => {
    const err = errors.InvalidPayloadPath({ path: 'a.b.c' });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('InvalidPayloadPathError');
    err.type.should.equal('InvalidPayloadPath');
    err.fullType.should.equal('InvalidPayloadPath');
    err.path.should.equal('a.b.c');
    err.message.should.equal('Invalid Payload Path: a.b.c');
  });

  it('PayloadPathMismatch', () => {
    const err = errors.PayloadPathMismatch({ message: 'Mismatch message' });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('PayloadPathMismatchError');
    err.type.should.equal('PayloadPathMismatch');
    err.message.should.equal('Mismatch message');
  });

  it('works with new', () => {
    const err = new errors.InvalidTemplate({ message: 'Created with new' });
    err.should.be.an.instanceOf(Error);
    err.name.should.equal('InvalidTemplateError');
    err.message.should.equal('Created with new');
  });
});
