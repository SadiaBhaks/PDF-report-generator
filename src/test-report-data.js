import { getReportData } from "./report-data.js";

const data = getReportData();
console.log(JSON.stringify(data, null, 2));
