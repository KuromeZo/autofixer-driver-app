// Checks the pure logic against the real demo data. Run with: npm run check:logic
const assert = require('node:assert/strict');
const { describe, test } = require('node:test');
const path = require('node:path');

const build = path.join(__dirname, '..', '.check-build');
const { vehicle, categories, reminders, tips, costHistory } = require(`${build}/data/index.js`);
const { daysBetween } = require(`${build}/logic/status.js`);
const R = require(`${build}/logic/reminders.js`);
const { ringProgress, isAllSet } = require(`${build}/logic/rings.js`);
const { pickTip } = require(`${build}/logic/tips.js`);
const { greeting } = require(`${build}/logic/greeting.js`);
const { summarizeCosts, monthLabel, monthLongLabel } = require(`${build}/logic/costs.js`);
const { formatNumber, plural } = require(`${build}/logic/format.js`);

const ctx = { today: vehicle.today, mileageKm: vehicle.mileageKm };
const viewsFor = (state) => R.buildReminderViews(reminders, state, ctx);
const listFor = (state) => R.attentionList(viewsFor(state), state);
const apply = (state, ...actions) => actions.reduce(R.remindersReducer, state);
const initial = R.initialRemindersState;

describe('status', () => {
  const byId = (id) => viewsFor(initial).find((v) => v.id === id);

  test('date, km and wear give the expected reasons', () => {
    assert.equal(byId('oc-insurance').reason, 'Overdue by 6 days');
    assert.equal(byId('inspection').reason, 'Due in 15 days');
    assert.equal(byId('wipers').reason, '92% worn, replace now');
    assert.equal(byId('brake-pads').reason, '78% worn');
  });

  test('item tracked by date and km uses the more urgent one', () => {
    assert.equal(byId('oil').status, 'soon');
    assert.equal(byId('oil').reason, '600 km left');
  });

  test('daysBetween counts whole days', () => {
    assert.equal(daysBetween('2026-12-14', '2026-12-29'), 15);
    assert.equal(daysBetween('2026-12-14', '2026-12-08'), -6);
  });
});

describe('attention list', () => {
  test('sorted by status, then legal documents, then urgency', () => {
    assert.deepEqual(
      listFor(initial).map((v) => v.id),
      ['oc-insurance', 'brake-fluid', 'wipers', 'inspection', 'oil', 'brake-pads', 'tyres'],
    );
  });

  test('snoozed items go to the bottom in the order they were snoozed', () => {
    const state = apply(initial, { type: 'snooze', id: 'oc-insurance' }, { type: 'snooze', id: 'tyres' });
    assert.deepEqual(listFor(state).slice(-2).map((v) => v.id), ['oc-insurance', 'tyres']);
    assert.equal(R.remindersReducer(state, { type: 'snooze', id: 'tyres' }), state, 'snoozing twice changes nothing');
  });

  test('done removes the item, clears its snooze and fills its ring', () => {
    const snoozed = apply(initial, { type: 'snooze', id: 'tyres' });
    const done = apply(snoozed, { type: 'done', id: 'tyres' });
    assert.ok(!listFor(done).some((v) => v.id === 'tyres'));
    assert.deepEqual(done.snoozedIds, []);
    const parts = (state) => ringProgress(categories, viewsFor(state)).find((r) => r.category === 'parts');
    assert.equal(parts(done).okCount, parts(initial).okCount + 1);
  });
});

describe('rings', () => {
  test('initial progress per category', () => {
    const rings = ringProgress(categories, viewsFor(initial));
    assert.deepEqual(rings.map((r) => [r.category, r.okCount, r.total]), [
      ['documents', 1, 3],
      ['service', 1, 3],
      ['parts', 1, 4],
    ]);
    assert.equal(isAllSet(rings), false);
  });

  test('all set once everything is done, reset starts over', () => {
    const allDone = apply(initial, ...listFor(initial).map((v) => ({ type: 'done', id: v.id })));
    assert.equal(listFor(allDone).length, 0);
    assert.equal(isAllSet(ringProgress(categories, viewsFor(allDone))), true);
    assert.deepEqual(R.remindersReducer(allDone, { type: 'reset' }), initial);
  });
});

describe('tips', () => {
  test('never the same tip twice in a row', () => {
    let previous = null;
    for (let i = 0; i < 2000; i++) {
      const tip = pickTip(tips, previous);
      assert.notEqual(tip.id, previous);
      previous = tip.id;
    }
  });

  test('edge cases: random() close to 1, a single tip', () => {
    assert.equal(pickTip(tips, null, () => 0.9999999).id, tips.at(-1).id);
    assert.equal(pickTip([tips[0]], tips[0].id).id, tips[0].id);
  });
});

describe('formatting and costs', () => {
  test('greeting by hour', () => {
    assert.deepEqual(
      [4, 5, 11, 12, 17, 18, 23].map(greeting),
      ['Good evening', 'Good morning', 'Good morning', 'Good afternoon', 'Good afternoon', 'Good evening', 'Good evening'],
    );
  });

  test('numbers and plurals', () => {
    assert.equal(formatNumber(118400), '118,400');
    assert.equal(formatNumber(-1200), '-1,200');
    assert.equal(plural(1, 'day'), '1 day');
    assert.equal(plural(3, 'day'), '3 days');
  });

  test('cost summary and month labels', () => {
    const summary = summarizeCosts(costHistory);
    assert.equal(summary.total, 3105);
    assert.equal(summary.max, 1240);
    assert.equal(summary.maxMonth, '2026-08');
    assert.equal(monthLabel('2026-08'), 'Aug');
    assert.equal(monthLongLabel('2026-12'), 'December 2026');
  });
});
