const ExcelJS = require('exceljs');

async function createTestExcel() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Users');

    worksheet.columns = [
        { header: 'STT', key: 'stt', width: 10 },
        { header: 'Username', key: 'username', width: 20 },
        { header: 'Email', key: 'email', width: 30 }
    ];

    worksheet.addRow({ stt: 1, username: 'testuser1', email: 'test1@example.com' });
    worksheet.addRow({ stt: 2, username: 'testuser2', email: 'test2@example.com' });

    await workbook.xlsx.writeFile('test_users.xlsx');
    console.log('✅ Created test_users.xlsx');
}

createTestExcel();
