"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting comprehensive B1 Church System database seed...');
    // Clean existing records in reverse dependency order
    await prisma.auditLog.deleteMany({});
    await prisma.notification.deleteMany({});
    await prisma.message.deleteMany({});
    await prisma.conversationMember.deleteMany({});
    await prisma.conversation.deleteMany({});
    await prisma.prayerInteraction.deleteMany({});
    await prisma.prayerRequest.deleteMany({});
    await prisma.volunteerAssignment.deleteMany({});
    await prisma.volunteerProfile.deleteMany({});
    await prisma.authorizedPickup.deleteMany({});
    await prisma.childProfile.deleteMany({});
    await prisma.checkinSession.deleteMany({});
    await prisma.attendanceRecord.deleteMany({});
    await prisma.attendanceSession.deleteMany({});
    await prisma.eventRegistration.deleteMany({});
    await prisma.event.deleteMany({});
    await prisma.donation.deleteMany({});
    await prisma.recurringDonation.deleteMany({});
    await prisma.givingFund.deleteMany({});
    await prisma.sermon.deleteMany({});
    await prisma.sermonSeries.deleteMany({});
    await prisma.livestream.deleteMany({});
    await prisma.groupMember.deleteMany({});
    await prisma.group.deleteMany({});
    await prisma.ministryMember.deleteMany({});
    await prisma.ministry.deleteMany({});
    await prisma.announcement.deleteMany({});
    await prisma.websitePage.deleteMany({});
    await prisma.siteSetting.deleteMany({});
    await prisma.familyMember.deleteMany({});
    await prisma.family.deleteMany({});
    await prisma.service.deleteMany({});
    await prisma.campus.deleteMany({});
    await prisma.member.deleteMany({});
    await prisma.userRole.deleteMany({});
    await prisma.rolePermission.deleteMany({});
    await prisma.permission.deleteMany({});
    await prisma.role.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.church.deleteMany({});
    // 1. Create Default Church
    const church = await prisma.church.create({
        data: {
            name: 'Grace Community Church',
            subdomain: 'grace',
            motto: 'Loving God, Loving People, Serving the World',
            logoUrl: 'https://images.unsplash.com/photo-1438032005730-c779502df39b?w=200&auto=format&fit=crop&q=80',
            address: '1240 Faith Boulevard, Springfield, IL 62704',
            phone: '+1 (555) 234-5678',
            email: 'contact@gracecommunity.org',
            website: 'https://gracecommunity.org',
            currency: 'USD',
            timezone: 'America/Chicago',
        },
    });
    console.log(`Created Church: ${church.name} (${church.id})`);
    // 2. Create Campuses
    const mainCampus = await prisma.campus.create({
        data: {
            churchId: church.id,
            name: 'Main Sanctuary Campus',
            address: '1240 Faith Boulevard, Springfield, IL',
            phone: '+1 (555) 234-5678',
            isMain: true,
        },
    });
    const northCampus = await prisma.campus.create({
        data: {
            churchId: church.id,
            name: 'North Campus & Youth Center',
            address: '450 Northridge Parkway, Springfield, IL',
            phone: '+1 (555) 234-9900',
            isMain: false,
        },
    });
    // 3. Create Permissions
    const permissionData = [
        { code: 'members.view', displayName: 'View Members', module: 'MEMBERS' },
        { code: 'members.create', displayName: 'Create Members', module: 'MEMBERS' },
        { code: 'members.edit', displayName: 'Edit Members', module: 'MEMBERS' },
        { code: 'members.delete', displayName: 'Delete Members', module: 'MEMBERS' },
        { code: 'members.export', displayName: 'Export Members', module: 'MEMBERS' },
        { code: 'directory.view', displayName: 'View Member Directory', module: 'DIRECTORY' },
        { code: 'directory.manage', displayName: 'Manage Directory Settings', module: 'DIRECTORY' },
        { code: 'attendance.view', displayName: 'View Attendance', module: 'ATTENDANCE' },
        { code: 'attendance.create', displayName: 'Record Attendance', module: 'ATTENDANCE' },
        { code: 'attendance.manage', displayName: 'Manage Attendance Sessions', module: 'ATTENDANCE' },
        { code: 'checkin.operate', displayName: 'Operate Check-in Kiosk', module: 'CHECKIN' },
        { code: 'giving.view', displayName: 'View Financial Ledger', module: 'GIVING' },
        { code: 'giving.create', displayName: 'Record Donations', module: 'GIVING' },
        { code: 'giving.manage', displayName: 'Manage Funds & Settings', module: 'GIVING' },
        { code: 'giving.refund', displayName: 'Issue Refunds', module: 'GIVING' },
        { code: 'giving.export', displayName: 'Export Financial Reports', module: 'GIVING' },
        { code: 'events.view', displayName: 'View Events', module: 'EVENTS' },
        { code: 'events.create', displayName: 'Create Events', module: 'EVENTS' },
        { code: 'events.edit', displayName: 'Edit Events', module: 'EVENTS' },
        { code: 'events.delete', displayName: 'Delete Events', module: 'EVENTS' },
        { code: 'events.registrations.manage', displayName: 'Manage Event Registrations', module: 'EVENTS' },
        { code: 'sermons.view', displayName: 'View Sermons', module: 'SERMONS' },
        { code: 'sermons.create', displayName: 'Create Sermons', module: 'SERMONS' },
        { code: 'sermons.edit', displayName: 'Edit Sermons', module: 'SERMONS' },
        { code: 'sermons.delete', displayName: 'Delete Sermons', module: 'SERMONS' },
        { code: 'livestream.manage', displayName: 'Manage Livestream Broadcasts', module: 'LIVESTREAM' },
        { code: 'groups.view', displayName: 'View Groups', module: 'GROUPS' },
        { code: 'groups.manage', displayName: 'Manage Groups', module: 'GROUPS' },
        { code: 'ministries.view', displayName: 'View Ministries', module: 'MINISTRIES' },
        { code: 'ministries.manage', displayName: 'Manage Ministries', module: 'MINISTRIES' },
        { code: 'prayer.view', displayName: 'View Prayer Requests', module: 'PRAYER' },
        { code: 'prayer.manage', displayName: 'Moderate Prayer Requests', module: 'PRAYER' },
        { code: 'announcements.view', displayName: 'View Announcements', module: 'ANNOUNCEMENTS' },
        { code: 'announcements.create', displayName: 'Create Announcements', module: 'ANNOUNCEMENTS' },
        { code: 'announcements.manage', displayName: 'Manage Announcements', module: 'ANNOUNCEMENTS' },
        { code: 'volunteers.view', displayName: 'View Volunteers', module: 'VOLUNTEERS' },
        { code: 'volunteers.manage', displayName: 'Manage Volunteer Schedules', module: 'VOLUNTEERS' },
        { code: 'children.view', displayName: 'View Children Roster', module: 'CHILDREN' },
        { code: 'children.manage', displayName: 'Manage Child Check-in & Security', module: 'CHILDREN' },
        { code: 'website.view', displayName: 'View Website Pages', module: 'WEBSITE' },
        { code: 'website.create', displayName: 'Create Pages', module: 'WEBSITE' },
        { code: 'website.edit', displayName: 'Edit Pages', module: 'WEBSITE' },
        { code: 'website.publish', displayName: 'Publish Website', module: 'WEBSITE' },
        { code: 'reports.view', displayName: 'View Reports', module: 'REPORTS' },
        { code: 'reports.export', displayName: 'Export Reports', module: 'REPORTS' },
        { code: 'users.manage', displayName: 'Manage System Users', module: 'SYSTEM' },
        { code: 'roles.manage', displayName: 'Manage Roles & Permissions', module: 'SYSTEM' },
        { code: 'settings.manage', displayName: 'Manage Church Settings', module: 'SYSTEM' },
        { code: 'audit.view', displayName: 'View Audit Logs', module: 'SYSTEM' },
    ];
    const permissionsMap = {};
    for (const perm of permissionData) {
        const created = await prisma.permission.create({ data: perm });
        permissionsMap[perm.code] = created;
    }
    // 4. Create Roles
    const rolesList = [
        { name: 'SUPER_ADMIN', displayName: 'Super Administrator', description: 'Full root access to all system functions and tenant settings' },
        { name: 'CHURCH_ADMIN', displayName: 'Church Administrator', description: 'Administrative oversight over church operations, members, and giving' },
        { name: 'PASTOR', displayName: 'Senior / Associate Pastor', description: 'Pastoral oversight, sermons, ministries, and pastoral care' },
        { name: 'STAFF', displayName: 'Church Staff', description: 'General church operations, events, and member assistance' },
        { name: 'MINISTRY_LEADER', displayName: 'Ministry Leader', description: 'Leads specific church ministries and manages volunteers' },
        { name: 'GROUP_LEADER', displayName: 'Small Group Leader', description: 'Leads small groups and Bible study fellowships' },
        { name: 'FINANCE_ADMIN', displayName: 'Finance Administrator / Treasurer', description: 'Manages tithes, offerings, campaigns, and financial statements' },
        { name: 'CHECKIN_OPERATOR', displayName: 'Check-in & Kiosk Operator', description: 'Oversees weekend service check-in and child security' },
        { name: 'MEDIA_ADMIN', displayName: 'Media & Communications Director', description: 'Oversees sermons, livestreams, media, and website pages' },
        { name: 'VOLUNTEER_COORDINATOR', displayName: 'Volunteer Coordinator', description: 'Schedules and manages volunteer rosters' },
        { name: 'MEMBER', displayName: 'Church Member', description: 'Standard parishioner portal access' },
        { name: 'GUEST', displayName: 'Guest / Visitor', description: 'Guest access to events and online giving' },
    ];
    const roleEntities = {};
    for (const r of rolesList) {
        const createdRole = await prisma.role.create({
            data: {
                name: r.name,
                displayName: r.displayName,
                description: r.description,
                isSystem: true,
            },
        });
        roleEntities[r.name] = createdRole;
        // Assign all permissions to SUPER_ADMIN and CHURCH_ADMIN
        if (r.name === 'SUPER_ADMIN' || r.name === 'CHURCH_ADMIN') {
            for (const p of Object.values(permissionsMap)) {
                await prisma.rolePermission.create({
                    data: {
                        roleId: createdRole.id,
                        permissionId: p.id,
                    },
                });
            }
        }
    }
    // 5. Create System Users
    const passwordHash = await bcryptjs_1.default.hash('Password123!', 10);
    const superAdminUser = await prisma.user.create({
        data: {
            churchId: church.id,
            email: 'dr.leonard@b1church.org',
            passwordHash,
            firstName: 'Dr. Leonard',
            lastName: 'Senior Pastor',
            phone: '+1 (555) 100-0001',
            avatarUrl: '/images/leaders/dr-leonard.jpg',
        },
    });
    await prisma.userRole.create({
        data: { userId: superAdminUser.id, roleId: roleEntities['SUPER_ADMIN'].id },
    });
    await prisma.userRole.create({
        data: { userId: superAdminUser.id, roleId: roleEntities['PASTOR'].id },
    });
    const financeUser = await prisma.user.create({
        data: {
            churchId: church.id,
            email: 'finance@gracecommunity.org',
            passwordHash,
            firstName: 'Mark',
            lastName: 'Robertson',
            phone: '+1 (555) 100-0004',
            avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        },
    });
    await prisma.userRole.create({
        data: { userId: financeUser.id, roleId: roleEntities['FINANCE_ADMIN'].id },
    });
    const mediaUser = await prisma.user.create({
        data: {
            churchId: church.id,
            email: 'media@gracecommunity.org',
            passwordHash,
            firstName: 'Rachel',
            lastName: 'Green',
            phone: '+1 (555) 100-0005',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        },
    });
    await prisma.userRole.create({
        data: { userId: mediaUser.id, roleId: roleEntities['MEDIA_ADMIN'].id },
    });
    // 6. Create Members & Families
    // Member profile for Dr. Leonard (Senior Pastor & Super Admin)
    const pastorMember = await prisma.member.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            userId: superAdminUser.id,
            memberNumber: 'MEM-00001',
            firstName: 'Dr. Leonard',
            lastName: 'Senior Pastor',
            email: 'dr.leonard@b1church.org',
            phone: '+1 (555) 100-0001',
            gender: 'MALE',
            dateOfBirth: new Date('1978-04-12'),
            maritalStatus: 'MARRIED',
            address: '742 Faith Boulevard',
            city: 'Springfield',
            state: 'IL',
            postalCode: '62704',
            membershipStatus: 'ACTIVE',
            membershipDate: new Date('2015-01-10'),
            baptismStatus: 'YES',
            profilePictureUrl: '/images/leaders/dr-leonard.jpg',
        },
    });
    // Member profile for Mark Robertson
    const markMember = await prisma.member.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            userId: financeUser.id,
            memberNumber: 'MEM-00002',
            firstName: 'Mark',
            lastName: 'Robertson',
            email: 'finance@gracecommunity.org',
            phone: '+1 (555) 100-0004',
            gender: 'MALE',
            dateOfBirth: new Date('1982-09-21'),
            maritalStatus: 'MARRIED',
            address: '884 Pine Valley Way',
            city: 'Springfield',
            state: 'IL',
            postalCode: '62704',
            membershipStatus: 'ACTIVE',
            membershipDate: new Date('2018-03-14'),
            baptismStatus: 'YES',
            profilePictureUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        },
    });
    // Member 3: James Miller
    const millerUser = await prisma.user.create({
        data: {
            churchId: church.id,
            email: 'james.miller@gracecommunity.org',
            passwordHash,
            firstName: 'James',
            lastName: 'Miller',
            phone: '+1 (555) 300-1122',
            avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
        },
    });
    await prisma.userRole.create({
        data: { userId: millerUser.id, roleId: roleEntities['MEMBER'].id },
    });
    const millerMember = await prisma.member.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            userId: millerUser.id,
            memberNumber: 'MEM-00003',
            firstName: 'James',
            lastName: 'Miller',
            email: 'james.miller@gracecommunity.org',
            phone: '+1 (555) 300-1122',
            gender: 'MALE',
            dateOfBirth: new Date('1985-11-05'),
            maritalStatus: 'MARRIED',
            address: '324 Oak Ridge Ave',
            city: 'Springfield',
            state: 'IL',
            postalCode: '62704',
            membershipStatus: 'ACTIVE',
            membershipDate: new Date('2019-05-18'),
            baptismStatus: 'YES',
            emergencyContactName: 'Hannah Miller',
            emergencyContactPhone: '+1 (555) 300-1123',
            emergencyContactRelation: 'Spouse',
            profilePictureUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
        },
    });
    // Spouse: Hannah Miller
    const hannahMember = await prisma.member.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            memberNumber: 'MEM-00004',
            firstName: 'Hannah',
            lastName: 'Miller',
            email: 'hannah.miller@example.com',
            phone: '+1 (555) 300-1123',
            gender: 'FEMALE',
            dateOfBirth: new Date('1987-03-19'),
            maritalStatus: 'MARRIED',
            address: '324 Oak Ridge Ave',
            city: 'Springfield',
            state: 'IL',
            postalCode: '62704',
            membershipStatus: 'ACTIVE',
            membershipDate: new Date('2019-05-18'),
            baptismStatus: 'YES',
            profilePictureUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        },
    });
    // Child 1: Toby Miller
    const tobyMember = await prisma.member.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            memberNumber: 'MEM-00005',
            firstName: 'Toby',
            lastName: 'Miller',
            gender: 'MALE',
            dateOfBirth: new Date('2018-07-22'), // 8 yrs
            maritalStatus: 'SINGLE',
            membershipStatus: 'ACTIVE',
            membershipDate: new Date('2020-01-01'),
            notes: 'Allergic to peanuts and dairy',
        },
    });
    // Child Profile & Authorized Pickups for Toby
    const tobyChildProfile = await prisma.childProfile.create({
        data: {
            memberId: tobyMember.id,
            allergyNotes: 'Severe Peanut Allergy (EpiPen in backpack)',
            medicalNotes: 'Asthma inhaler as needed',
            specialNeeds: 'None',
        },
    });
    await prisma.authorizedPickup.create({
        data: {
            childProfileId: tobyChildProfile.id,
            name: 'James Miller',
            phone: '+1 (555) 300-1122',
            relationship: 'Father',
            isEmergency: true,
        },
    });
    await prisma.authorizedPickup.create({
        data: {
            childProfileId: tobyChildProfile.id,
            name: 'Hannah Miller',
            phone: '+1 (555) 300-1123',
            relationship: 'Mother',
            isEmergency: true,
        },
    });
    // Child 2: Lily Miller
    const lilyMember = await prisma.member.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            memberNumber: 'MEM-00006',
            firstName: 'Lily',
            lastName: 'Miller',
            gender: 'FEMALE',
            dateOfBirth: new Date('2021-02-14'), // 5 yrs
            maritalStatus: 'SINGLE',
            membershipStatus: 'ACTIVE',
        },
    });
    const lilyChildProfile = await prisma.childProfile.create({
        data: {
            memberId: lilyMember.id,
            allergyNotes: 'No known allergies',
        },
    });
    await prisma.authorizedPickup.create({
        data: {
            childProfileId: lilyChildProfile.id,
            name: 'James Miller',
            phone: '+1 (555) 300-1122',
            relationship: 'Father',
        },
    });
    // Create Family Unit for Millers
    const millerFamily = await prisma.family.create({
        data: {
            churchId: church.id,
            name: 'The Miller Family',
            address: '324 Oak Ridge Ave, Springfield, IL',
            notes: 'Regular active family, serving in Sunday school and hospitality.',
        },
    });
    await prisma.familyMember.createMany({
        data: [
            { familyId: millerFamily.id, memberId: millerMember.id, roleInFamily: 'HEAD', isPrimaryContact: true },
            { familyId: millerFamily.id, memberId: hannahMember.id, roleInFamily: 'SPOUSE', isPrimaryContact: false },
            { familyId: millerFamily.id, memberId: tobyMember.id, roleInFamily: 'CHILD', isPrimaryContact: false },
            { familyId: millerFamily.id, memberId: lilyMember.id, roleInFamily: 'CHILD', isPrimaryContact: false },
        ],
    });
    // Additional Member: Michael Chen (Member & Volunteer)
    const chenUser = await prisma.user.create({
        data: {
            churchId: church.id,
            email: 'michael.chen@example.com',
            passwordHash,
            firstName: 'Michael',
            lastName: 'Chen',
            phone: '+1 (555) 440-8811',
            avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
        },
    });
    await prisma.userRole.create({
        data: { userId: chenUser.id, roleId: roleEntities['MEMBER'].id },
    });
    const chenMember = await prisma.member.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            userId: chenUser.id,
            memberNumber: 'MEM-00007',
            firstName: 'Michael',
            lastName: 'Chen',
            email: 'michael.chen@example.com',
            phone: '+1 (555) 440-8811',
            gender: 'MALE',
            dateOfBirth: new Date('1990-08-30'),
            maritalStatus: 'SINGLE',
            address: '150 Westwood Dr',
            city: 'Springfield',
            state: 'IL',
            postalCode: '62704',
            membershipStatus: 'ACTIVE',
            membershipDate: new Date('2021-09-10'),
            baptismStatus: 'YES',
            profilePictureUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
        },
    });
    // Volunteer Profile for Michael Chen
    await prisma.volunteerProfile.create({
        data: {
            memberId: chenMember.id,
            skills: 'Audio Engineering, Video Streaming, Guitar, Youth Mentorship',
            availabilityNotes: 'Available Sunday mornings and Wednesday evenings',
            preferredMinistries: 'Worship & Media, Youth Ministry',
            backgroundCheckStatus: 'APPROVED',
            backgroundCheckDate: new Date('2024-01-15'),
        },
    });
    // 7. Worship Services
    const sundayMorningService = await prisma.service.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            name: 'Sunday Morning Celebration',
            description: 'Main congregational worship service with live choir and expository sermon.',
            dayOfWeek: 'SUNDAY',
            time: '10:00 AM',
            isActive: true,
        },
    });
    const wednesdayService = await prisma.service.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            name: 'Wednesday Midweek Encounter',
            description: 'Deep scripture study, communal prayer, and worship.',
            dayOfWeek: 'WEDNESDAY',
            time: '07:00 PM',
            isActive: true,
        },
    });
    // 8. Attendance Sessions
    const lastSunday = new Date();
    lastSunday.setDate(lastSunday.getDate() - (lastSunday.getDay() || 7));
    lastSunday.setHours(10, 0, 0, 0);
    const session1 = await prisma.attendanceSession.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            serviceId: sundayMorningService.id,
            sessionDate: lastSunday,
            topic: 'Walking in the Spirit',
            totalCount: 384,
            adultCount: 298,
            childCount: 62,
            visitorCount: 24,
            recordedByUserId: superAdminUser.id,
        },
    });
    // Attendance individual records
    await prisma.attendanceRecord.createMany({
        data: [
            { sessionId: session1.id, memberId: pastorMember.id, status: 'PRESENT', checkinMethod: 'MANUAL' },
            { sessionId: session1.id, memberId: markMember.id, status: 'PRESENT', checkinMethod: 'MANUAL' },
            { sessionId: session1.id, memberId: millerMember.id, status: 'PRESENT', checkinMethod: 'SELF_KIOSK' },
            { sessionId: session1.id, memberId: hannahMember.id, status: 'PRESENT', checkinMethod: 'SELF_KIOSK' },
            { sessionId: session1.id, memberId: tobyMember.id, status: 'PRESENT', checkinMethod: 'SELF_KIOSK' },
            { sessionId: session1.id, memberId: chenMember.id, status: 'PRESENT', checkinMethod: 'QR_SCAN' },
        ],
    });
    // 9. Giving Funds
    const genFund = await prisma.givingFund.create({
        data: {
            churchId: church.id,
            name: 'General Tithes & Offerings',
            code: 'GEN-01',
            description: 'Supports the daily operations, pastoral ministry, and general mission of Grace Church.',
            targetAmount: 500000,
            isActive: true,
        },
    });
    const bldFund = await prisma.givingFund.create({
        data: {
            churchId: church.id,
            name: 'Building & Sanctuary Expansion Fund',
            code: 'BLD-01',
            description: 'Dedicated fund for modernizing our youth center and expanding community facilities.',
            targetAmount: 250000,
            isActive: true,
        },
    });
    const misFund = await prisma.givingFund.create({
        data: {
            churchId: church.id,
            name: 'Global Missions & Outreach',
            code: 'MIS-01',
            description: 'Funding missionaries in East Africa, medical clinics, and local homeless shelters.',
            targetAmount: 100000,
            isActive: true,
        },
    });
    // Seed Donations
    await prisma.donation.createMany({
        data: [
            {
                churchId: church.id,
                fundId: genFund.id,
                memberId: markMember.id,
                amount: 500,
                currency: 'USD',
                paymentMethod: 'CARD',
                paymentGateway: 'STRIPE',
                transactionRef: 'STRIPE_TX_SEED_001',
                status: 'COMPLETED',
                receiptNumber: 'REC-2026-0001',
                createdAt: new Date(Date.now() - 86400000 * 3),
            },
            {
                churchId: church.id,
                fundId: bldFund.id,
                memberId: millerMember.id,
                amount: 250,
                currency: 'USD',
                paymentMethod: 'PAYPAL',
                paymentGateway: 'PAYPAL',
                transactionRef: 'PP_TX_SEED_002',
                status: 'COMPLETED',
                receiptNumber: 'REC-2026-0002',
                createdAt: new Date(Date.now() - 86400000 * 5),
            },
            {
                churchId: church.id,
                fundId: misFund.id,
                memberId: chenMember.id,
                amount: 150,
                currency: 'USD',
                paymentMethod: 'MPESA',
                paymentGateway: 'MOBILE_MONEY',
                transactionRef: 'MPESA_TX_SEED_003',
                status: 'COMPLETED',
                receiptNumber: 'REC-2026-0003',
                createdAt: new Date(Date.now() - 86400000 * 7),
            },
            {
                churchId: church.id,
                fundId: genFund.id,
                guestName: 'Robert Langdon',
                guestEmail: 'robert.l@example.com',
                amount: 100,
                currency: 'USD',
                paymentMethod: 'CARD',
                paymentGateway: 'STRIPE',
                transactionRef: 'STRIPE_TX_SEED_004',
                status: 'COMPLETED',
                receiptNumber: 'REC-2026-0004',
                createdAt: new Date(Date.now() - 86400000 * 1),
            },
        ],
    });
    // 10. Events
    const easterEvent = await prisma.event.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            title: 'Grace Annual Easter Celebration & Community Picnic',
            slug: 'easter-celebration-2026',
            description: 'Join us for a glorious morning celebrating the Resurrection of Jesus Christ followed by a community luncheon, bounce houses for children, and outdoor games.',
            bannerUrl: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?w=800&auto=format&fit=crop&q=80',
            location: 'Main Sanctuary & Church Lawns',
            category: 'WORSHIP',
            startDate: new Date('2026-04-05T09:00:00Z'),
            endDate: new Date('2026-04-05T14:00:00Z'),
            registrationRequired: true,
            maxCapacity: 600,
            currentRegistrations: 142,
            price: 0,
            organizerName: 'Sarah Jenkins',
            organizerEmail: 'churchadmin@gracecommunity.org',
        },
    });
    const leadershipEvent = await prisma.event.create({
        data: {
            churchId: church.id,
            campusId: mainCampus.id,
            title: 'Men of Honor Leadership Breakfast',
            slug: 'men-leadership-breakfast',
            description: 'A monthly gathering for men seeking spiritual growth, character sharpening, and encouraging fellowship over a warm buffet breakfast.',
            bannerUrl: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&auto=format&fit=crop&q=80',
            location: 'Fellowship Hall - Room 102',
            category: 'FELLOWSHIP',
            startDate: new Date('2026-09-12T08:00:00Z'),
            endDate: new Date('2026-09-12T10:30:00Z'),
            registrationRequired: true,
            maxCapacity: 80,
            currentRegistrations: 34,
            price: 15,
            organizerName: 'Pastor Johnathan Hayes',
            organizerEmail: 'pastor.john@gracecommunity.org',
        },
    });
    // Seed Event Registrations
    await prisma.eventRegistration.create({
        data: {
            eventId: easterEvent.id,
            memberId: millerMember.id,
            ticketCode: 'TKT-EASTER-8910',
            ticketsCount: 4,
            totalPaid: 0,
            paymentStatus: 'FREE',
            status: 'CONFIRMED',
        },
    });
    // 11. Sermon Series & Sermons
    const sermonSeries1 = await prisma.sermonSeries.create({
        data: {
            churchId: church.id,
            title: 'Anchored: Unshakable Faith in Changing Times',
            description: 'An in-depth 8-week verse-by-verse exposition through the Epistle to the Hebrews.',
            coverImageUrl: 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&auto=format&fit=crop&q=80',
            startDate: new Date('2026-01-04'),
        },
    });
    await prisma.sermon.createMany({
        data: [
            {
                churchId: church.id,
                seriesId: sermonSeries1.id,
                title: 'Jesus: The Supreme Revelation of God',
                speaker: 'Pastor Johnathan Hayes',
                scripture: 'Hebrews 1:1-4',
                sermonDate: new Date('2026-01-04'),
                videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                audioUrl: 'https://example.com/audio/sermon-hebrews-1.mp3',
                thumbnailUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80',
                summary: 'God has spoken decisively to humankind through His Son Jesus Christ, the exact imprint of His divine nature.',
                notes: '1. God spoke through prophets in diverse ways. 2. He now speaks finally in the Son. 3. Jesus sustains all things by His powerful word.',
                viewsCount: 642,
            },
            {
                churchId: church.id,
                seriesId: sermonSeries1.id,
                title: 'Do Not Drift Away: Warning and Exhortation',
                speaker: 'Pastor Johnathan Hayes',
                scripture: 'Hebrews 2:1-4',
                sermonDate: new Date('2026-01-11'),
                videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                thumbnailUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop&q=80',
                summary: 'We must pay the closest attention to what we have heard so that we do not drift away from eternal truth.',
                viewsCount: 512,
            },
        ],
    });
    // 12. Livestream
    await prisma.livestream.create({
        data: {
            churchId: church.id,
            title: 'Grace Sunday Morning Live Broadcast',
            platform: 'YOUTUBE',
            streamUrl: 'https://www.youtube.com/embed/live_stream?channel=GRACE_COMMUNITY',
            isLive: false,
            scheduledStartTime: new Date('2026-08-23T10:00:00Z'),
            sermonNotes: 'Follow along with today’s scripture: Romans 8:28-39. Download your digital bulletin below.',
        },
    });
    // 13. Groups
    const youngAdultsGroup = await prisma.group.create({
        data: {
            churchId: church.id,
            leaderMemberId: chenMember.id,
            name: 'Young Adults & Professionals Fellowship',
            category: 'YOUTH',
            description: 'College students, post-grads, and young professionals connecting weekly for dinner, worship, and Bible discussion.',
            meetingSchedule: 'Every Tuesday at 7:00 PM',
            location: 'North Campus Youth Lounge',
            maxMembers: 30,
            bannerUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&auto=format&fit=crop&q=80',
        },
    });
    await prisma.groupMember.create({
        data: {
            groupId: youngAdultsGroup.id,
            memberId: chenMember.id,
            role: 'LEADER',
        },
    });
    // 14. Ministries
    const worshipMinistry = await prisma.ministry.create({
        data: {
            churchId: church.id,
            leaderMemberId: markMember.id,
            name: 'Worship & Media Arts',
            description: 'Leading our congregation into heartfelt worship each week through music, sound engineering, lighting, and live broadcasting.',
            schedule: 'Rehearsals Thursdays at 6:30 PM & Sunday Call-time 7:30 AM',
            meetingLocation: 'Sanctuary Stage & Sound Booth',
            contactEmail: 'worship@gracecommunity.org',
        },
    });
    await prisma.ministryMember.create({
        data: {
            ministryId: worshipMinistry.id,
            memberId: chenMember.id,
            role: 'VOLUNTEER',
        },
    });
    // 15. Prayer Requests
    const prayerReq = await prisma.prayerRequest.create({
        data: {
            churchId: church.id,
            memberId: millerMember.id,
            submitterName: 'James Miller',
            title: 'Praying for my mother recovering from surgery',
            description: 'Please join our family in prayer for my mother Margaret as she recovers from hip replacement surgery this week. Praying for peace and quick healing.',
            category: 'HEALING',
            visibility: 'PUBLIC',
            status: 'PRAYING',
            prayerCount: 18,
        },
    });
    await prisma.prayerInteraction.create({
        data: {
            prayerRequestId: prayerReq.id,
            userId: superAdminUser.id,
        },
    });
    // 16. Announcements
    await prisma.announcement.createMany({
        data: [
            {
                churchId: church.id,
                title: 'New Member Welcome & Discovery Class',
                content: 'Are you looking to make Grace Community Church your spiritual home? Register today for our 3-week Discovery Class starting next Sunday at 11:45 AM.',
                priority: 'HIGH',
                targetAudience: 'EVERYONE',
                authorName: 'Pastor Johnathan Hayes',
            },
            {
                churchId: church.id,
                title: 'Community Food Drive This Saturday',
                content: 'Bring non-perishable canned goods, rice, and baby supplies to the Church North Parking lot this Saturday between 9:00 AM and 1:00 PM.',
                priority: 'NORMAL',
                targetAudience: 'MEMBERS',
                authorName: 'Sarah Jenkins',
            },
        ],
    });
    // 17. Website Builder Initial Setup
    await prisma.websitePage.create({
        data: {
            churchId: church.id,
            title: 'Home',
            slug: 'home',
            isHomepage: true,
            isPublished: true,
            metaTitle: 'Grace Community Church | Welcome Home',
            metaDescription: 'Grace Community Church is a vibrant Christ-centered family in Springfield, IL.',
            contentJson: JSON.stringify({
                sections: [
                    {
                        id: 'sec-hero',
                        type: 'hero',
                        headline: 'Welcome Home to Grace',
                        subheadline: 'A community where everyone is welcomed, faith is ignited, and hope is restored.',
                        ctaPrimaryText: 'Plan Your Visit',
                        ctaPrimaryLink: '/about',
                        ctaSecondaryText: 'Watch Online',
                        ctaSecondaryLink: '/livestream',
                        backgroundUrl: 'https://images.unsplash.com/photo-1438032005730-c779502df39b?w=1600&auto=format&fit=crop&q=80',
                    },
                    {
                        id: 'sec-services',
                        type: 'service_times',
                        title: 'Worship With Us This Weekend',
                        subtitle: 'Sundays at 8:30 AM & 10:00 AM | Wednesdays at 7:00 PM',
                    },
                ],
            }),
        },
    });
    // 18. Site Settings
    await prisma.siteSetting.createMany({
        data: [
            { churchId: church.id, settingKey: 'brand_color_primary', settingValue: '#1E3A8A' },
            { churchId: church.id, settingKey: 'brand_color_accent', settingValue: '#D97706' },
            { churchId: church.id, settingKey: 'social_facebook', settingValue: 'https://facebook.com/gracechurch' },
            { churchId: church.id, settingKey: 'social_youtube', settingValue: 'https://youtube.com/gracechurch' },
            { churchId: church.id, settingKey: 'social_instagram', settingValue: 'https://instagram.com/gracechurch' },
        ],
    });
    console.log('✅ Seed completed successfully with all realistic roles, members, services, events, sermons, and financials!');
}
main()
    .catch((e) => {
    console.error('❌ Error during database seeding:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
