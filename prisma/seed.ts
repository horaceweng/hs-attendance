// in backend/prisma/seed.ts --- FINAL TYPE-SAFE VERSION

import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log(`Start seeding ...`);

  // --- 使用 upsert 安全地建立基礎資料 ---
  console.log('Upserting leave types...');
  const leaveTypesData = [
    { id: 1, name: '病假', description: '因個人身體不適請假' },
    { id: 2, name: '事假', description: '因處理私人事務請假' },
    { id: 3, name: '公假', description: '因公務或代表學校參加活動' },
  ];
  for (const lt of leaveTypesData) {
    await prisma.leaveType.upsert({ where: { id: lt.id }, update: {}, create: lt });
  }

  console.log('Upserting grades...');
  const gradesData = [
    { id: 10, name: 'Grade 10' }, { id: 11, name: 'Grade 11' }, { id: 12, name: 'Grade 12' },
  ];
  for (const gradeInfo of gradesData) {
    await prisma.grade.upsert({ where: { id: gradeInfo.id }, update: {}, create: gradeInfo });
  }
  
  // --- 清除並重建使用者和學生資料 ---
  await prisma.teacherClassAssignment.deleteMany({});
  await prisma.studentClassEnrollment.deleteMany({});
  await prisma.attendanceRecord.deleteMany({});
  await prisma.leaveRequest.deleteMany({});
  await prisma.student.deleteMany({});
  await prisma.class.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Creating users...');
  await prisma.user.createMany({
    data: [
      { name: '紀輔則', role: Role.teacher }, { name: '林龍伸', role: Role.teacher },
      { name: '王新', role: Role.teacher }, { name: '怡茜', role: Role.GA_specialist },
      { name: '張老師', role: Role.teacher },
    ]
  });
  
  const studentsData = [
    { studentId: 'J10402', name: '王凱亭', grade: 10 }, { studentId: 'J10413', name: '王暐諺', grade: 10 },
    { studentId: 'J10418', name: '楊少軒', grade: 10 }, { studentId: 'J10419', name: '李沛芸', grade: 10 },
    { studentId: 'J10428', name: '何沂蓁', grade: 10 }, { studentId: 'J10401', name: '蔡書妍', grade: 10 },
    { studentId: 'J10422', name: '李予昕', grade: 10 }, { studentId: 'J10429', name: '辜紹輔', grade: 10 },
    { studentId: 'J10431', name: '陳孟弘', grade: 10 }, { studentId: 'J10430', name: '曾郁涵', grade: 10 },
    { studentId: 'J10434', name: '張廖嘉嵩', grade: 10 }, { studentId: 'J10437', name: '張恩菻', grade: 10 },
    { studentId: 'J10438', name: '王翊庭', grade: 10 }, { studentId: 'J10440', name: '張凱芸', grade: 10 },
    { studentId: 'J10441', name: '羅靖麒', grade: 10 }, { studentId: 'J10443', name: '李耕甫', grade: 10 },
    { studentId: 'J10444', name: '林施凡', grade: 10 }, { studentId: 'J10435', name: '張廖芯湄', grade: 11 },
    { studentId: 'I10345', name: '吳亮岑', grade: 11 }, { studentId: 'I10319', name: '林思妤', grade: 11 },
    { studentId: 'I10330', name: '馬竟家', grade: 11 }, { studentId: 'I10350', name: '賴安國', grade: 11 },
    { studentId: 'I10324', name: '邱悅恆', grade: 11 }, { studentId: 'I10331', name: '洪廉莆', grade: 11 },
    { studentId: 'I10313', name: '翁芮怡', grade: 11 }, { studentId: 'I10304', name: '許漢霖', grade: 11 },
    { studentId: 'I10344', name: '黃首仁', grade: 11 }, { studentId: 'I10337', name: '楊有容', grade: 11 },
    { studentId: 'I10320', name: '葉璞懷', grade: 11 }, { studentId: 'I10335', name: '董子瑄', grade: 11 },
    { studentId: 'I10347', name: '蔡欣宸', grade: 11 },
    { studentId: 'H10202', name: '曹沐恩', grade: 12 }, { studentId: 'H10209', name: '張芷綺', grade: 12 },
    { studentId: 'H10211', name: '張容嫣', grade: 12 }, { studentId: 'H10213', name: '翁晨瑾', grade: 12 },
    { studentId: 'H10237', name: '陳筠今', grade: 12 }, { studentId: 'H10224', name: '謝季玲', grade: 12 },
    { studentId: 'H10238', name: '黃慈恩', grade: 12 }, { studentId: 'H10214', name: '廖昱晴', grade: 12 },
    { studentId: 'H10242', name: '白萱聆', grade: 12 }, { studentId: 'H10243', name: '李杰睿', grade: 12 },
  ];
  
  for (const gradeInfo of gradesData) {
    await prisma.class.create({ data: { name: `${gradeInfo.id}A`, gradeId: gradeInfo.id, schoolYear: 2025 }});
  }
  
  await prisma.student.createMany({
    data: studentsData.map(s => ({ studentId: s.studentId, name: s.name, birthday: new Date('2010-01-01'), gender: 'other' })),
  });

  console.log('Enrolling students into classes...');
  const all_classes = await prisma.class.findMany();
  const all_students = await prisma.student.findMany();
  const studentMap = new Map(all_students.map(s => [s.studentId, s]));
  const classMap = new Map(all_classes.map(c => [c.name, c]));

  // 【核心修正】在這裡明確定義 enrollmentsToCreate 陣列的型別
  const enrollmentsToCreate: { studentId: number; classId: number; schoolYear: number; }[] = [];
  
  for (const s_data of studentsData) {
    const student = studentMap.get(s_data.studentId);
    const class_ = classMap.get(`${s_data.grade}A`);
    if (student && class_) {
        enrollmentsToCreate.push({
            studentId: student.id,
            classId: class_.id,
            schoolYear: 2025
        });
    }
  }
  await prisma.studentClassEnrollment.createMany({ data: enrollmentsToCreate });

  // --- 指派老師到班級 ---
  console.log('Assigning teachers to classes...');
  const teacherFuZe = await prisma.user.findFirst({ where: { name: '紀輔則' } });
  const teacherLongShen = await prisma.user.findFirst({ where: { name: '林龍伸' } });
  const teacherXin = await prisma.user.findFirst({ where: { name: '王新' } });
  const class10A = classMap.get('10A');
  const class11A = classMap.get('11A');
  const class12A = classMap.get('12A');
  if (teacherFuZe && class10A) await prisma.teacherClassAssignment.create({ data: { teacherId: teacherFuZe.id, classId: class10A.id, schoolYear: '2025', isActive: true }});
  if (teacherLongShen && class11A) await prisma.teacherClassAssignment.create({ data: { teacherId: teacherLongShen.id, classId: class11A.id, schoolYear: '2025', isActive: true }});
  if (teacherXin && class12A) await prisma.teacherClassAssignment.create({ data: { teacherId: teacherXin.id, classId: class12A.id, schoolYear: '2025', isActive: true }});

  console.log(`Seeding finished.`);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
}).finally(async () => {
    await prisma.$disconnect();
});