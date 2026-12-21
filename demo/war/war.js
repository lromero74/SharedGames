// Table Lab demo page for war: thin loader — all table behavior lives in
// view.js so hosts embed the identical code path via mountGame.
import { mountTable } from '../card-table/shell.js';
import { createWarTable } from './view.js';

const handle = createWarTable(mountTable, document.querySelector('#table-root'), {});
document.querySelector('#launch').onclick = () => handle.open();
handle.open();
