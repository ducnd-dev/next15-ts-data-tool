// Script to generate sample CSV data
const fs = require('fs');

function generateSampleData() {
  const csvData = ['Cột A,Cột B,Cột C']; // Header
  
  const prefixes = ['ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQR', 'STU', 'VWX', 'YZ1', 'BC2'];
  const companies = ['Công ty TNHH', 'Công ty CP', 'Doanh nghiệp', 'Tập đoàn', 'Chi nhánh'];
  const cities = ['Hà Nội', 'TP.HCM', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ', 'Vũng Tàu', 'Huế', 'Nha Trang', 'Buôn Ma Thuột', 'Quy Nhon'];
  
  for (let i = 1; i <= 10000; i++) {
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const number = String(i).padStart(6, '0');
    const columnA = `${prefix}${number}`;
    
    const company = companies[Math.floor(Math.random() * companies.length)];
    const companyNumber = Math.floor(Math.random() * 999) + 1;
    const columnB = `${company} ${companyNumber}`;
    
    const city = cities[Math.floor(Math.random() * cities.length)];
    const phone = `0${Math.floor(Math.random() * 9) + 1}${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`;
    const columnC = `${city} - ${phone}`;
    
    csvData.push(`"${columnA}","${columnB}","${columnC}"`);
  }
  
  return csvData.join('\n');
}

const sampleData = generateSampleData();
fs.writeFileSync('./sample-data.csv', sampleData);
console.log('Generated sample-data.csv with 10,000 rows');