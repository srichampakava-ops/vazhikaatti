const assert=require('assert'),{matchIntent,validate}=require('../frontend/src/logic.js');
assert.equal(matchIntent('I need an income certificate'),'apply');
assert.equal(matchIntent('வருமான சான்றிதழ் வேண்டும்'),'apply');
assert.equal(matchIntent('fix my rejected income certificate'),'fix');
assert.equal(matchIntent('passport'),null);
assert.equal(validate('file','photo','a.exe'),'filetype');
assert.equal(validate('text','address','short'),'short');
assert.equal(validate('number','income','5000'),null);
console.log('All tests passed');
