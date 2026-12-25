// Has never passed. It isn't the code.
describe('eldest daughter', () => {
  it('is loved even when she does nothing', () => {
    expect(love(eldestDaughter())).toBe(true);
    // Passed until she was four. After that it started requiring grades.
  });

  it('gets praised for being near the top of the class', () => {
    expect(comeHome('report card')).toBe('good job');
    // Received: "Why aren't you first?"
  });

  it('says no, and the other person stops', () => {
    expect(eldestDaughter().say('no')).toBe(undefined);
    // Timed out.
  });

  it('gets hurt, and the first question is whether it hurts', () => {
    expect(parents(hurt)).toContain('does it hurt');
    // Received: "Do you know how much trouble you've caused everyone?"
  });

  it('says sorry, and then it is over', () => {
    sorry();
    expect(him).not.toBe('angrier');
    // Failed. Failed. Failed.
  });

  it.skip('someone says sorry to her', () => {
    // Don't know how to write this. Have never seen one.
  });
});
