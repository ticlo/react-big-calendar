const assert = require('node:assert/strict');
const test = require('node:test');
const Selection = require('../es/Selection').default;

test('only mouseup commits a drag and Escape cancels the active gesture', (t) => {
  const surface = new EventTarget();
  surface.contains = (node) => node === surface;
  surface.elementFromPoint = () => surface;
  global.document = surface;
  global.window = new EventTarget();
  const selection = new Selection(() => surface);
  t.after(() => {
    selection.teardown();
    delete global.document;
    delete global.window;
  });

  const actions = [];
  for (const action of ['click', 'select', 'reset']) {
    selection.on(action, () => actions.push(action));
  }
  const send = (type, extra = {}) =>
    surface.dispatchEvent(
      Object.assign(new Event(type, { cancelable: true }), extra)
    );
  const point = { clientX: 0, clientY: 0, pageX: 0, pageY: 0 };
  send('mousedown', point);
  send('mousemove', { ...point, pageY: 20 });
  send('keydown', { key: 'Shift' });
  assert.deepEqual(actions, []);
  send('mouseup', point);
  send('mousedown', point);
  send('keydown', { key: 'Escape' });
  send('mouseup', point);
  send('keydown', { key: 'Escape' });
  assert.deepEqual(actions, ['select', 'reset']);
  assert.ok(send('dragover'));
  assert.ok(send('drop'));
});
