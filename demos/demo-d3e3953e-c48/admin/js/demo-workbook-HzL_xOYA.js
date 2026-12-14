import {downloadDemoWorkbook as saveWorkbook} from './spreadsheet-io.js';
import {demoExcelRows} from '../../excel-data.js';
export {readDemoWorkbook} from './spreadsheet-io.js';
export function downloadDemoWorkbook(name, headers, rows) {
  saveWorkbook(name, headers, demoExcelRows(headers, rows));
}
