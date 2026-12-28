/**
 * School Profile & Statistics Repository (Phase 3: SQLite Parameterized Queries)
 */
const { getDb } = require('../../db/connection');

function mapRow(row) {
  if (!row) return null;
  return {
    nameEn: row.name_en,
    nameHi: row.name_hi,
    addressEn: row.address_en,
    addressHi: row.address_hi,
    udiseCode: row.udise_code,
    upmspCode: row.upmsp_code,
    establishedDate: row.established_date,
    email: row.email,
    phone: row.phone,
    heroKickerHi: row.hero_kicker_hi || '',
    heroKickerEn: row.hero_kicker_en || '',
    heroTitleHi: row.hero_title_hi || '',
    heroTitleEn: row.hero_title_en || '',
    heroLeadHi: row.hero_lead_hi || '',
    heroLeadEn: row.hero_lead_en || '',
    officeHoursHi: row.office_hours_hi || '',
    officeHoursEn: row.office_hours_en || '',
    totalStudents: row.total_students,
    class9Students: row.class9_students,
    class10Students: row.class10_students,
    boardPassRate: row.board_pass_rate,
    teachingStaffCount: row.teaching_staff_count,
    classroomsCount: row.classrooms_count,
    scienceLabsCount: row.science_labs_count,
    computerLabStatus: row.computer_lab_status,
    libraryStatus: row.library_status,
    playgroundStatus: row.playground_status,
    updatedAt: row.updated_at
  };
}

async function getProfile() {
  const db = getDb();
  const row = db.prepare('SELECT * FROM school_profile WHERE id = 1 LIMIT 1').get();
  return mapRow(row);
}

async function updateProfile(data) {
  const existing = await getProfile();
  if (!existing) return null;

  const db = getDb();
  const merged = {
    nameEn: data.nameEn !== undefined ? data.nameEn : existing.nameEn,
    nameHi: data.nameHi !== undefined ? data.nameHi : existing.nameHi,
    addressEn: data.addressEn !== undefined ? data.addressEn : existing.addressEn,
    addressHi: data.addressHi !== undefined ? data.addressHi : existing.addressHi,
    udiseCode: data.udiseCode !== undefined ? data.udiseCode : existing.udiseCode,
    upmspCode: data.upmspCode !== undefined ? data.upmspCode : existing.upmspCode,
    establishedDate: data.establishedDate !== undefined ? data.establishedDate : existing.establishedDate,
    email: data.email !== undefined ? data.email : existing.email,
    phone: data.phone !== undefined ? data.phone : existing.phone,
    heroKickerHi: data.heroKickerHi !== undefined ? data.heroKickerHi : existing.heroKickerHi,
    heroKickerEn: data.heroKickerEn !== undefined ? data.heroKickerEn : existing.heroKickerEn,
    heroTitleHi: data.heroTitleHi !== undefined ? data.heroTitleHi : existing.heroTitleHi,
    heroTitleEn: data.heroTitleEn !== undefined ? data.heroTitleEn : existing.heroTitleEn,
    heroLeadHi: data.heroLeadHi !== undefined ? data.heroLeadHi : existing.heroLeadHi,
    heroLeadEn: data.heroLeadEn !== undefined ? data.heroLeadEn : existing.heroLeadEn,
    officeHoursHi: data.officeHoursHi !== undefined ? data.officeHoursHi : existing.officeHoursHi,
    officeHoursEn: data.officeHoursEn !== undefined ? data.officeHoursEn : existing.officeHoursEn,
    totalStudents: data.totalStudents !== undefined ? Number(data.totalStudents) : existing.totalStudents,
    class9Students: data.class9Students !== undefined ? Number(data.class9Students) : existing.class9Students,
    class10Students: data.class10Students !== undefined ? Number(data.class10Students) : existing.class10Students,
    boardPassRate: data.boardPassRate !== undefined ? data.boardPassRate : existing.boardPassRate,
    teachingStaffCount: data.teachingStaffCount !== undefined ? Number(data.teachingStaffCount) : existing.teachingStaffCount,
    classroomsCount: data.classroomsCount !== undefined ? Number(data.classroomsCount) : existing.classroomsCount,
    scienceLabsCount: data.scienceLabsCount !== undefined ? Number(data.scienceLabsCount) : existing.scienceLabsCount,
    computerLabStatus: data.computerLabStatus !== undefined ? data.computerLabStatus : existing.computerLabStatus,
    libraryStatus: data.libraryStatus !== undefined ? data.libraryStatus : existing.libraryStatus,
    playgroundStatus: data.playgroundStatus !== undefined ? data.playgroundStatus : existing.playgroundStatus
  };

  db.prepare(`
    UPDATE school_profile
    SET name_en = ?, name_hi = ?, address_en = ?, address_hi = ?,
        udise_code = ?, upmsp_code = ?, established_date = ?,
        email = ?, phone = ?,
        hero_kicker_hi = ?, hero_kicker_en = ?,
        hero_title_hi = ?, hero_title_en = ?,
        hero_lead_hi = ?, hero_lead_en = ?,
        office_hours_hi = ?, office_hours_en = ?,
        total_students = ?, class9_students = ?, class10_students = ?,
        board_pass_rate = ?, teaching_staff_count = ?, classrooms_count = ?, science_labs_count = ?,
        computer_lab_status = ?, library_status = ?, playground_status = ?,
        updated_at = datetime('now')
    WHERE id = 1
  `).run(
    merged.nameEn, merged.nameHi, merged.addressEn, merged.addressHi,
    merged.udiseCode, merged.upmspCode, merged.establishedDate,
    merged.email, merged.phone,
    merged.heroKickerHi, merged.heroKickerEn,
    merged.heroTitleHi, merged.heroTitleEn,
    merged.heroLeadHi, merged.heroLeadEn,
    merged.officeHoursHi, merged.officeHoursEn,
    merged.totalStudents, merged.class9Students, merged.class10Students,
    merged.boardPassRate, merged.teachingStaffCount, merged.classroomsCount, merged.scienceLabsCount,
    merged.computerLabStatus, merged.libraryStatus, merged.playgroundStatus
  );

  return getProfile();
}

module.exports = {
  getProfile,
  updateProfile
};
