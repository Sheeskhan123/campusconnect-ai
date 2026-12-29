import assert from 'node:assert/strict';
import{serviceCatalog,restoreTracker,advanceRequest}from './helpdesk.js';
assert.equal(serviceCatalog.length,6);
assert.equal(new Set(serviceCatalog.map(c=>c.id)).size,6);
for(const c of serviceCatalog){assert.equal(c.title.length,3);assert.equal(c.steps.length,3);for(const s of c.steps)assert.equal(s.length,3)}
assert.deepEqual(restoreTracker({checks:{library:[0,0,1,7,'2']}}).checks,{library:[0,1]});
assert.equal(restoreTracker({requests:[{id:'a',service:'invalid',status:'done',date:'2027-01-01'}]}).requests.length,0);
assert.equal(advanceRequest(advanceRequest('planned')),'done');
console.log('PASS service catalog, multilingual fields, checklist validation, invalid record rejection, workflow status');
