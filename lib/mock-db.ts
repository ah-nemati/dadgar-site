import 'server-only';

import { scryptSync } from 'node:crypto';
import { BLOG_POSTS } from '@/data/blog-posts';
import type {
  AppointmentStatus,
  CaseStatus,
  ConsultationPriority,
  ConsultationStatus,
  SupportThreadStatus,
  UserRole,
  UserStatus,
} from '@/types/content';

export interface MockTestAccountInfo {
  role: UserRole;
  label: string;
  name: string;
  email: string;
  password: string;
}

export const MOCK_TEST_ACCOUNTS: MockTestAccountInfo[] = [
  {
    role: 'ADMIN',
    label: 'مدیر سایت',
    name: 'مدیر سامانه',
    email: 'admin@dadgar.ir',
    password: 'Admin@123456',
  },
  {
    role: 'LAWYER',
    label: 'وکیل',
    name: 'مجید سواری',
    email: 'lawyer@dadgar.ir',
    password: 'Lawyer@123456',
  },
  {
    role: 'CLIENT',
    label: 'موکل ۱',
    name: 'علی رضایی',
    email: 'client@dadgar.ir',
    password: 'Client@123456',
  },
  {
    role: 'CLIENT',
    label: 'موکل ۲',
    name: 'سارا محمدی',
    email: 'sara@dadgar.ir',
    password: 'Client@123456',
  },
];

export function isMockDbEnabled(): boolean {
  return process.env.MOCK_DB !== 'false';
}

interface MockUserRow {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  passwordChangedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MockLawyerProfileRow {
  userId: string;
  licenseNumber: string;
  education: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface MockSessionRow {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
  ipHash: string | null;
  userAgentHash: string | null;
  createdAt: Date;
  lastSeenAt: Date;
}

interface MockPasswordResetRow {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
  usedAt: Date | null;
  requestedAt: Date;
}

interface MockRateLimitRow {
  identifierHash: string;
  action: string;
  attempts: number;
  windowStartedAt: Date;
  blockedUntil: Date | null;
  updatedAt: Date;
}

interface MockConsultationRow {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  practiceArea: string | null;
  message: string;
  status: ConsultationStatus;
  priority: ConsultationPriority;
  adminNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MockBlogPostRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  published: boolean;
  featured: boolean;
  imageUrl: string | null;
  imageFileId: string | null;
  imageAlt: string | null;
  authorName: string | null;
  reviewerName: string | null;
  sourceUrls: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MockCaseRow {
  id: number;
  clientId: string;
  caseNumber: string;
  title: string;
  court: string | null;
  status: CaseStatus;
  description: string | null;
  nextAction: string | null;
  nextActionAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MockCaseUpdateRow {
  id: number;
  caseId: number;
  title: string;
  body: string;
  createdAt: Date;
}

interface MockClientDocumentRow {
  id: number;
  caseId: number;
  clientId: string;
  title: string;
  fileId: string | null;
  filePath: string;
  fileName: string;
  mimeType: string | null;
  fileSize: number | null;
  createdAt: Date;
}

interface MockSupportThreadRow {
  id: number;
  clientId: string;
  subject: string;
  practiceArea: string | null;
  status: SupportThreadStatus;
  createdAt: Date;
  updatedAt: Date;
}

interface MockSupportMessageRow {
  id: number;
  threadId: number;
  senderId: string;
  body: string;
  createdAt: Date;
}

interface MockSupportAttachmentRow {
  id: number;
  messageId: number;
  threadId: number;
  uploadedBy: string;
  fileId: string;
  filePath: string;
  fileName: string;
  mimeType: string | null;
  fileSize: number | null;
  createdAt: Date;
}

interface MockAppointmentRow {
  id: number;
  clientId: string;
  subject: string;
  requestedAt: Date;
  status: AppointmentStatus;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MockAuditLogRow {
  id: number;
  actorId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: Date;
}

interface MockContentOverrideRow {
  key: string;
  data: unknown;
  updatedBy: string | null;
  updatedAt: Date;
}

export interface MockFileEntry {
  fileId: string;
  filePath: string;
  fileName: string;
  mimeType: string;
  bytes: Uint8Array;
}

export interface MockDbState {
  users: MockUserRow[];
  lawyerProfiles: MockLawyerProfileRow[];
  userSessions: MockSessionRow[];
  passwordResetTokens: MockPasswordResetRow[];
  authRateLimits: MockRateLimitRow[];
  consultationRequests: MockConsultationRow[];
  blogPosts: MockBlogPostRow[];
  clientCases: MockCaseRow[];
  caseUpdates: MockCaseUpdateRow[];
  clientDocuments: MockClientDocumentRow[];
  supportThreads: MockSupportThreadRow[];
  supportMessages: MockSupportMessageRow[];
  supportAttachments: MockSupportAttachmentRow[];
  appointments: MockAppointmentRow[];
  auditLogs: MockAuditLogRow[];
  contentOverrides: MockContentOverrideRow[];
  files: Map<string, MockFileEntry>;
  sequences: {
    consultationRequests: number;
    blogPosts: number;
    clientCases: number;
    caseUpdates: number;
    clientDocuments: number;
    supportThreads: number;
    supportMessages: number;
    supportAttachments: number;
    appointments: number;
    auditLogs: number;
  };
}

function hashSeedPassword(password: string): string {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const derived = scryptSync(password, salt, 32, {
    N: 16_384,
    r: 8,
    p: 1,
    maxmem: 32 * 1024 * 1024,
  });
  return [
    'scrypt-v1',
    '16384',
    '8',
    '1',
    Buffer.from(salt).toString('base64url'),
    Buffer.from(derived).toString('base64url'),
  ].join('$');
}

function nextBusinessAppointmentDate(daysAhead: number, hour: number, minute: number): Date {
  const candidate = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  const workingDays = new Set([6, 0, 1, 2, 3]);
  while (!workingDays.has(candidate.getUTCDay())) {
    candidate.setUTCDate(candidate.getUTCDate() + 1);
  }
  const yyyy = candidate.getUTCFullYear();
  const mm = String(candidate.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(candidate.getUTCDate()).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  const mi = String(minute).padStart(2, '0');
  return new Date(`${yyyy}-${mm}-${dd}T${hh}:${mi}:00+03:30`);
}

function createInitialMockState(): MockDbState {
  const now = new Date();
  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  const adminId = '11111111-1111-4111-8111-111111111111';
  const lawyerId = '22222222-2222-4222-8222-222222222222';
  const client1Id = '33333333-3333-4333-8333-333333333333';
  const client2Id = '44444444-4444-4444-8444-444444444444';

  const users: MockUserRow[] = [
    {
      id: adminId,
      email: 'admin@dadgar.ir',
      passwordHash: hashSeedPassword('Admin@123456'),
      name: 'مدیر سامانه',
      phone: '09120000001',
      role: 'ADMIN',
      status: 'ACTIVE',
      passwordChangedAt: daysAgo(15),
      createdAt: daysAgo(30),
      updatedAt: daysAgo(15),
    },
    {
      id: lawyerId,
      email: 'lawyer@dadgar.ir',
      passwordHash: hashSeedPassword('Lawyer@123456'),
      name: 'مجید سواری',
      phone: '09168038640',
      role: 'LAWYER',
      status: 'ACTIVE',
      passwordChangedAt: daysAgo(15),
      createdAt: daysAgo(29),
      updatedAt: daysAgo(15),
    },
    {
      id: client1Id,
      email: 'client@dadgar.ir',
      passwordHash: hashSeedPassword('Client@123456'),
      name: 'علی رضایی',
      phone: '09161112233',
      role: 'CLIENT',
      status: 'ACTIVE',
      passwordChangedAt: daysAgo(10),
      createdAt: daysAgo(20),
      updatedAt: daysAgo(10),
    },
    {
      id: client2Id,
      email: 'sara@dadgar.ir',
      passwordHash: hashSeedPassword('Client@123456'),
      name: 'سارا محمدی',
      phone: '09164445566',
      role: 'CLIENT',
      status: 'ACTIVE',
      passwordChangedAt: daysAgo(8),
      createdAt: daysAgo(14),
      updatedAt: daysAgo(8),
    },
  ];

  const lawyerProfiles: MockLawyerProfileRow[] = [
    {
      userId: lawyerId,
      licenseNumber: '2306',
      education: [
        'کارشناسی ارشد حقوق خصوصی',
        'کارشناسی ارشد زبان و ادبیات عربی',
      ],
      createdAt: daysAgo(29),
      updatedAt: daysAgo(29),
    },
  ];

  const blogPosts: MockBlogPostRow[] = [
    {
      id: 1,
      slug: 'راهنمای-اولیه-مشاوره-حقوقی',
      title: 'برای جلسه نخست مشاوره حقوقی چه مدارکی همراه داشته باشیم؟',
      category: 'راهنمای حقوقی',
      excerpt: 'چک‌لیستی کوتاه برای آماده‌سازی مدارک، قراردادها و پرسش‌های جلسه مشاوره.',
      content:
        'برای استفاده بهتر از زمان جلسه، اصل یا تصویر خوانای قراردادها، مکاتبات، ابلاغیه‌ها و یک خط زمانی کوتاه از رویدادها را همراه داشته باشید.\n\nهمچنین پرسش‌های اصلی خود را از قبل یادداشت کنید تا در جلسه مشاوره تمامی ابهامات حقوقی شما به‌صورت دقیق بررسی شود.',
      published: true,
      featured: true,
      imageUrl: '/images/profile.jpeg',
      imageFileId: null,
      imageAlt: 'مجید سواری وکیل پایه یک دادگستری',
      authorName: 'مجید سواری',
      reviewerName: 'مجید سواری',
      sourceUrls: [],
      seoTitle: null,
      seoDescription: null,
      createdAt: daysAgo(12),
      updatedAt: daysAgo(12),
    },
    ...BLOG_POSTS.map((post, index) => ({
      id: index + 2,
      slug: post.slug,
      title: post.title,
      category: post.category,
      excerpt: post.excerpt,
      content: post.content,
      published: true,
      featured: false,
      imageUrl: post.imageUrl ?? null,
      imageFileId: post.imageFileId ?? null,
      imageAlt: post.imageAlt ?? null,
      authorName: 'مجید سواری',
      reviewerName: null,
      sourceUrls: [],
      seoTitle: null,
      seoDescription: null,
      createdAt: daysAgo(14 + index * 3),
      updatedAt: daysAgo(14 + index * 3),
    })),
    {
      id: BLOG_POSTS.length + 2,
      slug: 'draft-contract-checklist',
      title: 'پیش‌نویس: نکات کلیدی در تنظیم مبایعه‌نامه ملکی',
      category: 'قراردادها',
      excerpt: 'مواردی که پیش از امضای مبایعه‌نامه باید بررسی شوند.',
      content: 'این مقاله در حال تکمیل و بازبینی نهایی است.',
      published: false,
      featured: false,
      imageUrl: null,
      imageFileId: null,
      imageAlt: null,
      authorName: 'مجید سواری',
      reviewerName: null,
      sourceUrls: [],
      seoTitle: null,
      seoDescription: null,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
  ];

  const clientCases: MockCaseRow[] = [
    {
      id: 1,
      clientId: client1Id,
      caseNumber: '1405-101',
      title: 'الزام به تنظیم سند رسمی آپارتمان گلستان',
      court: 'شعبه ۴ دادگاه حقوقی اهواز',
      status: 'in_progress',
      description: 'پیگیری دعوای الزام فروشنده به تنظیم سند رسمی انتقال ملک و اخذ پایان‌کار.',
      nextAction: 'ارائه لایحه تکمیلی و استعلام وضعیت ثبتی ملک',
      nextActionAt: nextBusinessAppointmentDate(4, 18, 0),
      createdAt: daysAgo(18),
      updatedAt: daysAgo(2),
    },
    {
      id: 2,
      clientId: client1Id,
      caseNumber: '1405-102',
      title: 'مطالبه وجه چک برگشتی صیادی',
      court: 'شعبه ۲ اجرای ثبت اهواز',
      status: 'waiting',
      description: 'صدور اجرائیه چک برگشتی به مبلغ ۴۵۰ میلیون تومان و پیگیری توقیف حساب.',
      nextAction: 'پیگیری پاسخ استعلام بانک‌ها از اجرای ثبت',
      nextActionAt: nextBusinessAppointmentDate(7, 17, 30),
      createdAt: daysAgo(11),
      updatedAt: daysAgo(3),
    },
    {
      id: 3,
      clientId: client2Id,
      caseNumber: '1405-103',
      title: 'تنظیم و بازبینی قرارداد مشارکت در ساخت',
      court: 'مشاوره و تنظیم قرارداد',
      status: 'new',
      description: 'بررسی شروط فسخ، زمان‌بندی تحویل واحدها و وجه التزام تاخیر در قرارداد مشارکت.',
      nextAction: 'برگزاری جلسه نهایی با طرفین قرارداد',
      nextActionAt: nextBusinessAppointmentDate(3, 19, 0),
      createdAt: daysAgo(6),
      updatedAt: daysAgo(1),
    },
  ];

  const caseUpdates: MockCaseUpdateRow[] = [
    {
      id: 1,
      caseId: 1,
      title: 'ثبت دادخواست و ارجاع به شعبه ۴',
      body: 'دادخواست الزام به تنظیم سند رسمی به همراه مستندات مبایعه‌نامه و گواهی عدم حضور ثبت شد و وقت رسیدگی تعیین گردید.',
      createdAt: daysAgo(15),
    },
    {
      id: 2,
      caseId: 1,
      title: 'ارسال استعلام ثبتی و شهرداری',
      body: 'نامه استعلام وضعیت پلاک ثبتی و بدهی‌های شهرداری از سوی شعبه صادر و پیگیری شد.',
      createdAt: daysAgo(2),
    },
    {
      id: 3,
      caseId: 2,
      title: 'صدور اجرائیه ثبتی',
      body: 'برگ اجرائیه چک صیادی صادر و به نشانی صادرکننده ابلاغ گردید.',
      createdAt: daysAgo(3),
    },
  ];

  const sampleDoc1Bytes = new TextEncoder().encode(
    'نمونه سند آزمایشی پرونده ۱ - قرارداد و صورت‌جلسه بررسی اولیه\nدفتر وکالت مجید سواری\n',
  );
  const sampleDoc2Bytes = new TextEncoder().encode(
    'نمونه گواهی عدم پرداخت چک صیادی (فایل آزمایشی)\nدفتر وکالت مجید سواری\n',
  );

  const files = new Map<string, MockFileEntry>([
    [
      'mock-doc-1',
      {
        fileId: 'mock-doc-1',
        filePath: '/client-documents/sample-contract-1405-101.txt',
        fileName: 'mbaye-nameh-1405-101.txt',
        mimeType: 'text/plain; charset=utf-8',
        bytes: sampleDoc1Bytes,
      },
    ],
    [
      'mock-doc-2',
      {
        fileId: 'mock-doc-2',
        filePath: '/client-documents/sample-cheque-1405-102.txt',
        fileName: 'govahi-adam-pardakht.txt',
        mimeType: 'text/plain; charset=utf-8',
        bytes: sampleDoc2Bytes,
      },
    ],
  ]);

  const clientDocuments: MockClientDocumentRow[] = [
    {
      id: 1,
      caseId: 1,
      clientId: client1Id,
      title: 'نسخه بررسی‌شده مبایعه‌نامه ملک',
      fileId: 'mock-doc-1',
      filePath: '/client-documents/sample-contract-1405-101.txt',
      fileName: 'mbaye-nameh-1405-101.txt',
      mimeType: 'text/plain; charset=utf-8',
      fileSize: sampleDoc1Bytes.byteLength,
      createdAt: daysAgo(14),
    },
    {
      id: 2,
      caseId: 2,
      clientId: client1Id,
      title: 'گواهی عدم پرداخت چک',
      fileId: 'mock-doc-2',
      filePath: '/client-documents/sample-cheque-1405-102.txt',
      fileName: 'govahi-adam-pardakht.txt',
      mimeType: 'text/plain; charset=utf-8',
      fileSize: sampleDoc2Bytes.byteLength,
      createdAt: daysAgo(9),
    },
  ];

  const supportThreads: MockSupportThreadRow[] = [
    {
      id: 1,
      clientId: client1Id,
      subject: 'سوال درباره مدارک لازم برای جلسه دادگاه هفته آینده',
      practiceArea: 'دعاوی ملکی',
      status: 'answered',
      createdAt: daysAgo(5),
      updatedAt: daysAgo(4),
    },
    {
      id: 2,
      clientId: client2Id,
      subject: 'بررسی بند وجه التزام در قرارداد مشارکت',
      practiceArea: 'تنظیم و بررسی قرارداد',
      status: 'open',
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  ];

  const supportMessages: MockSupportMessageRow[] = [
    {
      id: 1,
      threadId: 1,
      senderId: client1Id,
      body: 'سلام آقای وکیل، آیا برای جلسه رسیدگی نیاز است اصل قبوض پرداختی هم همراهم باشد؟',
      createdAt: daysAgo(5),
    },
    {
      id: 2,
      threadId: 1,
      senderId: lawyerId,
      body: 'سلام وقت بخیر. بله، لطفاً اصل فیش‌های بانکی و مبایعه‌نامه را برای تطبیق در جلسه به همراه داشته باشید.',
      createdAt: daysAgo(4),
    },
    {
      id: 3,
      threadId: 2,
      senderId: client2Id,
      body: 'سلام، پیش‌نویس جدید را از سازنده گرفته‌ام. لطفاً زمان بررسی آن را بفرمایید.',
      createdAt: daysAgo(1),
    },
  ];

  const appointments: MockAppointmentRow[] = [
    {
      id: 1,
      clientId: client1Id,
      subject: 'بررسی لایحه تکمیلی پرونده ملکی گلستان',
      requestedAt: nextBusinessAppointmentDate(2, 18, 0),
      status: 'confirmed',
      notes: 'حضور در دفتر اهواز با همراه داشتن اصل مبایعه‌نامه',
      createdAt: daysAgo(3),
      updatedAt: daysAgo(2),
    },
    {
      id: 2,
      clientId: client2Id,
      subject: 'مشاوره حضوری قرارداد مشارکت در ساخت',
      requestedAt: nextBusinessAppointmentDate(3, 19, 30),
      status: 'pending',
      notes: null,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: 3,
      clientId: client1Id,
      subject: 'جلسه مشاوره اولیه چک صیادی',
      requestedAt: daysAgo(12),
      status: 'completed',
      notes: 'بررسی مدارک انجام و پرونده تشکیل شد.',
      createdAt: daysAgo(15),
      updatedAt: daysAgo(12),
    },
  ];

  const consultationRequests: MockConsultationRow[] = [
    {
      id: 1,
      name: 'حمیدرضا کریمی',
      phone: '09167778899',
      email: 'karimi@example.com',
      practiceArea: 'دعاوی ملکی',
      message: 'در خصوص تاخیر سازنده در تحویل آپارتمان و مطالبه خسارت روزانه سوال داشتم.',
      status: 'new',
      priority: 'high',
      adminNotes: null,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: 2,
      name: 'مریم کاظمی',
      phone: '09365554433',
      email: null,
      practiceArea: 'حقوق خانواده',
      message: 'درخواست مشاوره تلفنی درباره توافق‌نامه حضانت و نفقه.',
      status: 'read',
      priority: 'normal',
      adminNotes: 'قرار شد فردا عصر تماس گرفته شود.',
      createdAt: daysAgo(3),
      updatedAt: daysAgo(2),
    },
  ];

  const auditLogs: MockAuditLogRow[] = [
    {
      id: 1,
      actorId: adminId,
      action: 'system.mock.init',
      entityType: 'system',
      entityId: 'mock-db',
      metadata: { mode: 'mock', users: users.length },
      createdAt: daysAgo(1),
    },
  ];

  return {
    users,
    lawyerProfiles,
    userSessions: [],
    passwordResetTokens: [],
    authRateLimits: [],
    consultationRequests,
    blogPosts,
    clientCases,
    caseUpdates,
    clientDocuments,
    supportThreads,
    supportMessages,
    supportAttachments: [],
    appointments,
    auditLogs,
    contentOverrides: [],
    files,
    sequences: {
      consultationRequests: consultationRequests.length,
      blogPosts: blogPosts.length,
      clientCases: clientCases.length,
      caseUpdates: caseUpdates.length,
      clientDocuments: clientDocuments.length,
      supportThreads: supportThreads.length,
      supportMessages: supportMessages.length,
      supportAttachments: 0,
      appointments: appointments.length,
      auditLogs: auditLogs.length,
    },
  };
}

const globalForMock = globalThis as unknown as {
  __dadgarMockDbState?: MockDbState;
};

export function getMockDbState(): MockDbState {
  if (!globalForMock.__dadgarMockDbState) {
    globalForMock.__dadgarMockDbState = createInitialMockState();
  }
  return globalForMock.__dadgarMockDbState;
}

function normalizeSql(text: string): string {
  return text.replace(/\s+/g, ' ').trim().toLowerCase();
}

function parsePgTextArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value !== 'string') return [];
  const raw = value.trim();
  if (!raw || raw === '{}') return [];
  if (raw.startsWith('{') && raw.endsWith('}')) {
    const body = raw.slice(1, -1);
    if (!body) return [];
    const items: string[] = [];
    let current = '';
    let quoted = false;
    let escaped = false;
    for (const char of body) {
      if (escaped) {
        current += char;
        escaped = false;
        continue;
      }
      if (char === '\\' && quoted) {
        escaped = true;
        continue;
      }
      if (char === '"') {
        quoted = !quoted;
        continue;
      }
      if (char === ',' && !quoted) {
        if (current.trim()) items.push(current.trim());
        current = '';
        continue;
      }
      current += char;
    }
    if (current.trim()) items.push(current.trim());
    return items;
  }
  return raw.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

function parseJsonValue(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (parsed && typeof parsed === 'object') return parsed as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return {};
}

function parseUnknownJson(value: unknown): unknown {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}

function toDateOrNull(value: unknown): Date | null {
  if (value == null || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function uniqueViolationError(detail: string): Error & { code: string } {
  const error = new Error(detail) as Error & { code: string };
  error.code = '23505';
  return error;
}

function formatUserRow(state: MockDbState, user: MockUserRow) {
  const lp = state.lawyerProfiles.find((item) => item.userId === user.id);
  return {
    id: user.id,
    fullName: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    licenseNumber: lp?.licenseNumber ?? null,
    education: lp ? [...lp.education] : null,
  };
}

function deleteUserCascade(state: MockDbState, userId: string): void {
  state.users = state.users.filter((u) => u.id !== userId);
  state.lawyerProfiles = state.lawyerProfiles.filter((lp) => lp.userId !== userId);
  state.userSessions = state.userSessions.filter((s) => s.userId !== userId);
  state.passwordResetTokens = state.passwordResetTokens.filter((t) => t.userId !== userId);

  const removedCaseIds = new Set(
    state.clientCases.filter((c) => c.clientId === userId).map((c) => c.id),
  );
  state.clientCases = state.clientCases.filter((c) => c.clientId !== userId);
  state.caseUpdates = state.caseUpdates.filter((u) => !removedCaseIds.has(u.caseId));
  state.clientDocuments = state.clientDocuments.filter(
    (d) => d.clientId !== userId && !removedCaseIds.has(d.caseId),
  );

  const removedThreadIds = new Set(
    state.supportThreads.filter((t) => t.clientId === userId).map((t) => t.id),
  );
  state.supportThreads = state.supportThreads.filter((t) => t.clientId !== userId);
  state.supportMessages = state.supportMessages.filter(
    (m) => !removedThreadIds.has(m.threadId) && m.senderId !== userId,
  );
  state.supportAttachments = state.supportAttachments.filter(
    (a) => !removedThreadIds.has(a.threadId) && a.uploadedBy !== userId,
  );

  state.appointments = state.appointments.filter((a) => a.clientId !== userId);
  for (const log of state.auditLogs) {
    if (log.actorId === userId) log.actorId = null;
  }
}

async function executeMockQuery(
  rawSql: string,
  params: unknown[],
): Promise<unknown[]> {
  const sql = normalizeSql(rawSql);
  const state = getMockDbState();
  const now = new Date();

  // 1. Health check
  if (sql.includes("to_regclass('public.users')")) {
    return [
      {
        usersTable: 'users',
        sessionsTable: 'user_sessions',
        rateLimitsTable: 'auth_rate_limits',
      },
    ];
  }

  // 2. Appointment reference time & advisory lock
  if (sql === 'select current_timestamp as now') {
    return [{ now }];
  }
  if (sql.startsWith('select pg_advisory_xact_lock(')) {
    return [{ pgAdvisoryXactLock: '' }];
  }

  // 3. Admin dashboard stats
  if (sql.includes('as active_cases') && sql.includes('as new_consultations')) {
    return [
      {
        clients: state.users.filter((u) => u.role === 'CLIENT').length,
        activeCases: state.clientCases.filter((c) => c.status !== 'closed').length,
        newConsultations: state.consultationRequests.filter((c) => c.status === 'new').length,
        openThreads: state.supportThreads.filter((t) => t.status !== 'closed').length,
        publishedPosts: state.blogPosts.filter((p) => p.published).length,
        draftPosts: state.blogPosts.filter((p) => !p.published).length,
        pendingAppointments: state.appointments.filter((a) => a.status === 'pending').length,
      },
    ];
  }

  // 4. Session lookup
  if (sql.includes('from user_sessions s') && sql.includes('join users u on u.id = s.user_id')) {
    const tokenHash = String(params[0] ?? '');
    const session = state.userSessions.find(
      (s) => s.tokenHash === tokenHash && s.expiresAt.getTime() > now.getTime(),
    );
    if (!session) return [];
    const user = state.users.find(
      (u) => u.id === session.userId && u.status === 'ACTIVE',
    );
    if (!user) return [];
    return [
      {
        id: user.id,
        email: user.email,
        fullName: user.name,
        phone: user.phone,
        role: user.role,
        status: user.status,
      },
    ];
  }

  // 5. user_sessions mutations
  if (sql === 'delete from user_sessions where expires_at <= now()') {
    state.userSessions = state.userSessions.filter(
      (s) => s.expiresAt.getTime() > now.getTime(),
    );
    return [];
  }
  if (sql.startsWith('insert into user_sessions')) {
    const [tokenHash, userId, expiresAt, ipHash, userAgentHash] = params;
    state.userSessions.push({
      tokenHash: String(tokenHash),
      userId: String(userId),
      expiresAt: toDateOrNull(expiresAt) ?? new Date(Date.now() + 7 * 86400 * 1000),
      ipHash: ipHash == null ? null : String(ipHash),
      userAgentHash: userAgentHash == null ? null : String(userAgentHash),
      createdAt: now,
      lastSeenAt: now,
    });
    return [];
  }
  if (sql.startsWith('delete from user_sessions where token_hash =')) {
    const tokenHash = String(params[0] ?? '');
    state.userSessions = state.userSessions.filter((s) => s.tokenHash !== tokenHash);
    return [];
  }
  if (sql.startsWith('delete from user_sessions where user_id =')) {
    const userId = String(params[0] ?? '');
    state.userSessions = state.userSessions.filter((s) => s.userId !== userId);
    return [];
  }

  // 6. auth_rate_limits
  if (sql.startsWith('insert into auth_rate_limits')) {
    const identifierHash = String(params[0] ?? '');
    const action = String(params[1] ?? '');
    const windowSeconds = Number(params[2] ?? 900);
    const blockSeconds = Number(params[5] ?? 900);
    const limit = Number(params[6] ?? 8);

    const windowMs = windowSeconds * 1000;
    const blockMs = blockSeconds * 1000;
    const existing = state.authRateLimits.find(
      (r) => r.identifierHash === identifierHash && r.action === action,
    );

    if (!existing) {
      const row: MockRateLimitRow = {
        identifierHash,
        action,
        attempts: 1,
        windowStartedAt: now,
        blockedUntil: null,
        updatedAt: now,
      };
      state.authRateLimits.push(row);
      return [{ attempts: row.attempts, blockedUntil: row.blockedUntil }];
    }

    if (existing.windowStartedAt.getTime() <= now.getTime() - windowMs) {
      existing.attempts = 1;
      existing.windowStartedAt = now;
      existing.blockedUntil = null;
      existing.updatedAt = now;
    } else {
      const nextAttempts = existing.attempts + 1;
      existing.attempts = nextAttempts;
      if (existing.blockedUntil && existing.blockedUntil.getTime() > now.getTime()) {
        existing.blockedUntil = new Date(now.getTime() + blockMs);
      } else if (nextAttempts >= limit) {
        existing.blockedUntil = new Date(now.getTime() + blockMs);
      }
      existing.updatedAt = now;
    }
    return [{ attempts: existing.attempts, blockedUntil: existing.blockedUntil }];
  }
  if (sql.startsWith('delete from auth_rate_limits')) {
    const key = String(params[0] ?? '');
    const action = String(params[1] ?? '');
    state.authRateLimits = state.authRateLimits.filter(
      (r) => !(r.identifierHash === key && r.action === action),
    );
    return [];
  }

  // 7. Users & Auth lookups / mutations
  if (
    sql.includes('from users') &&
    sql.includes('where lower(email) =')
  ) {
    const email = String(params[0] ?? '').toLowerCase();
    const user = state.users.find((u) => u.email.toLowerCase() === email);
    if (!user) return [];
    return [
      {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        role: user.role,
        status: user.status,
        fullName: user.name,
      },
    ];
  }

  if (sql.startsWith('select password_hash from users where id =')) {
    const id = String(params[0] ?? '');
    const user = state.users.find((u) => u.id === id);
    return user ? [{ passwordHash: user.passwordHash }] : [];
  }

  if (sql.startsWith('select id, name as full_name, email, phone, role, status, created_at, updated_at from users where id =')) {
    const id = String(params[0] ?? '');
    const user = state.users.find((u) => u.id === id);
    return user
      ? [
          {
            id: user.id,
            fullName: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            status: user.status,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
          },
        ]
      : [];
  }

  if (sql.startsWith('select id, email, role, status from users where id =')) {
    const id = String(params[0] ?? '');
    const user = state.users.find((u) => u.id === id);
    return user
      ? [{ id: user.id, email: user.email, role: user.role, status: user.status }]
      : [];
  }

  if (sql.includes("from users where role = 'admin' and status = 'active' and id <>")) {
    const excludeId = String(params[0] ?? '');
    const count = state.users.filter(
      (u) => u.role === 'ADMIN' && u.status === 'ACTIVE' && u.id !== excludeId,
    ).length;
    return [{ count }];
  }

  if (sql.includes('from users u left join lawyer_profiles lp on lp.user_id = u.id')) {
    if (sql.includes('where u.id =')) {
      const id = String(params[0] ?? '');
      const user = state.users.find((u) => u.id === id);
      return user ? [formatUserRow(state, user)] : [];
    }
    if (sql.includes("where u.role = 'client' and u.status = 'active'")) {
      return state.users
        .filter((u) => u.role === 'CLIENT' && u.status === 'ACTIVE')
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map((u) => formatUserRow(state, u));
    }
    return [...state.users]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((u) => formatUserRow(state, u));
  }

  if (sql.startsWith('insert into users')) {
    const id = String(params[0]);
    const email = String(params[1]).toLowerCase();
    const passwordHash = String(params[2]);
    const name = String(params[3]);
    const phone = params[4] == null ? null : String(params[4]);
    const role: UserRole = sql.includes("'client', 'active'")
      ? 'CLIENT'
      : (String(params[5]) as UserRole);

    if (state.users.some((u) => u.email.toLowerCase() === email)) {
      throw uniqueViolationError('duplicate key value violates unique constraint "users_email_lower_unique"');
    }

    state.users.push({
      id,
      email,
      passwordHash,
      name,
      phone,
      role,
      status: 'ACTIVE',
      passwordChangedAt: null,
      createdAt: now,
      updatedAt: now,
    });
    return [];
  }

  if (sql.startsWith('update users set password_hash =') && sql.includes('where id =') && !sql.includes('returning id')) {
    const passwordHash = String(params[0]);
    const id = String(params[1]);
    const user = state.users.find((u) => u.id === id);
    if (user) {
      user.passwordHash = passwordHash;
      if (sql.includes('password_changed_at = now()')) {
        user.passwordChangedAt = now;
      }
      user.updatedAt = now;
    }
    return [];
  }

  if (sql.startsWith('update users set password_hash =') && sql.includes('returning id')) {
    const passwordHash = String(params[0]);
    const userId = String(params[1]);
    const user = state.users.find((u) => u.id === userId && u.status !== 'DISABLED');
    if (!user) return [];
    user.passwordHash = passwordHash;
    user.passwordChangedAt = now;
    if (user.status === 'PASSWORD_RESET_REQUIRED') user.status = 'ACTIVE';
    user.updatedAt = now;
    return [{ id: user.id }];
  }

  if (sql.startsWith('update users set name =') && sql.includes('email =')) {
    const name = String(params[0]);
    const email = String(params[1]).toLowerCase();
    const phone = params[2] == null ? null : String(params[2]);
    const role = String(params[3]) as UserRole;
    const status = String(params[4]) as UserStatus;
    const userId = String(params[5]);

    if (state.users.some((u) => u.id !== userId && u.email.toLowerCase() === email)) {
      throw uniqueViolationError('duplicate key value violates unique constraint "users_email_lower_unique"');
    }

    const user = state.users.find((u) => u.id === userId);
    if (user) {
      user.name = name;
      user.email = email;
      user.phone = phone;
      user.role = role;
      user.status = status;
      user.updatedAt = now;
    }
    return [];
  }

  if (sql.startsWith('update users set name =') && !sql.includes('email =')) {
    const name = String(params[0]);
    const phone = params[1] == null ? null : String(params[1]);
    const id = String(params[2]);
    const user = state.users.find((u) => u.id === id);
    if (user) {
      user.name = name;
      user.phone = phone;
      user.updatedAt = now;
    }
    return [];
  }

  if (sql.startsWith("update users set status = 'password_reset_required' where id =")) {
    const userId = String(params[0]);
    const user = state.users.find((u) => u.id === userId);
    if (user) {
      user.status = 'PASSWORD_RESET_REQUIRED';
      user.updatedAt = now;
    }
    return [];
  }

  if (sql.startsWith('delete from users where id =')) {
    const userId = String(params[0]);
    deleteUserCascade(state, userId);
    return [];
  }

  // 8. lawyer_profiles
  if (sql.startsWith('insert into lawyer_profiles')) {
    const userId = String(params[0]);
    const licenseNumber = String(params[1] ?? '');
    const education = parsePgTextArray(params[2]);
    const existing = state.lawyerProfiles.find((lp) => lp.userId === userId);
    if (existing) {
      existing.licenseNumber = licenseNumber;
      existing.education = education;
      existing.updatedAt = now;
    } else {
      state.lawyerProfiles.push({
        userId,
        licenseNumber,
        education,
        createdAt: now,
        updatedAt: now,
      });
    }
    return [];
  }
  if (sql.startsWith('delete from lawyer_profiles where user_id =')) {
    const userId = String(params[0]);
    state.lawyerProfiles = state.lawyerProfiles.filter((lp) => lp.userId !== userId);
    return [];
  }

  // 9. password_reset_tokens
  if (sql.startsWith('select user_id from password_reset_tokens')) {
    const tokenHash = String(params[0]);
    const row = state.passwordResetTokens.find(
      (t) =>
        t.tokenHash === tokenHash &&
        t.usedAt === null &&
        t.expiresAt.getTime() > now.getTime(),
    );
    return row ? [{ userId: row.userId }] : [];
  }
  if (sql.startsWith('update password_reset_tokens set used_at = now()')) {
    const tokenHash = String(params[0]);
    const row = state.passwordResetTokens.find((t) => t.tokenHash === tokenHash);
    if (row) row.usedAt = now;
    return [];
  }
  if (sql.startsWith('delete from password_reset_tokens where user_id =') && sql.includes('token_hash <>')) {
    const userId = String(params[0]);
    const tokenHash = String(params[1]);
    state.passwordResetTokens = state.passwordResetTokens.filter(
      (t) => !(t.userId === userId && t.tokenHash !== tokenHash),
    );
    return [];
  }
  if (sql.startsWith('delete from password_reset_tokens where user_id =') && sql.includes('used_at is null')) {
    const userId = String(params[0]);
    state.passwordResetTokens = state.passwordResetTokens.filter(
      (t) => !(t.userId === userId && t.usedAt === null),
    );
    return [];
  }
  if (sql.startsWith('delete from password_reset_tokens where user_id =')) {
    const userId = String(params[0]);
    state.passwordResetTokens = state.passwordResetTokens.filter((t) => t.userId !== userId);
    return [];
  }
  if (sql.startsWith('insert into password_reset_tokens')) {
    const [tokenHash, userId, expiresAt] = params;
    state.passwordResetTokens.push({
      tokenHash: String(tokenHash),
      userId: String(userId),
      expiresAt: toDateOrNull(expiresAt) ?? new Date(Date.now() + 30 * 60 * 1000),
      usedAt: null,
      requestedAt: now,
    });
    return [];
  }

  // 10. content_overrides
  if (sql.startsWith('select data from content_overrides where key =')) {
    const key = String(params[0]);
    const row = state.contentOverrides.find((o) => o.key === key);
    return row ? [{ data: row.data }] : [];
  }
  if (sql.startsWith('insert into content_overrides')) {
    const key = String(params[0]);
    const data = parseUnknownJson(params[1]);
    const updatedBy = params[2] == null ? null : String(params[2]);
    const existing = state.contentOverrides.find((o) => o.key === key);
    if (existing) {
      existing.data = data;
      existing.updatedBy = updatedBy;
      existing.updatedAt = now;
    } else {
      state.contentOverrides.push({ key, data, updatedBy, updatedAt: now });
    }
    return [];
  }

  // 11. blog_posts
  if (
    sql.includes('from blog_posts') ||
    sql.startsWith('insert into blog_posts') ||
    sql.startsWith('update blog_posts')
  ) {
    if (sql.startsWith('select') && sql.includes('where slug =') && sql.includes('published = true')) {
      const slug = String(params[0]);
      const post = state.blogPosts.find((p) => p.slug === slug && p.published);
      return post ? [{ ...post }] : [];
    }
    if (sql.startsWith('select') && sql.includes('where id =')) {
      const id = Number(params[0]);
      const post = state.blogPosts.find((p) => p.id === id);
      return post ? [{ ...post }] : [];
    }
    if (sql.startsWith('select') && sql.includes('where published = true') && sql.includes('order by featured desc')) {
      return [...state.blogPosts]
        .filter((p) => p.published)
        .sort((a, b) => {
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return b.createdAt.getTime() - a.createdAt.getTime();
        })
        .map((p) => ({ ...p }));
    }
    if (sql.startsWith('select') && sql.includes('where published = true')) {
      return [...state.blogPosts]
        .filter((p) => p.published)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map((p) => ({ ...p }));
    }
    if (sql.startsWith('select')) {
      return [...state.blogPosts]
        .sort((a, b) => {
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return b.createdAt.getTime() - a.createdAt.getTime();
        })
        .map((p) => ({ ...p }));
    }
    if (sql.startsWith('insert into blog_posts')) {
      const slug = String(params[0]);
      if (state.blogPosts.some((p) => p.slug === slug)) {
        throw uniqueViolationError('duplicate key value violates unique constraint "blog_posts_slug_key"');
      }
      const created: MockBlogPostRow = {
        id: ++state.sequences.blogPosts,
        slug,
        title: String(params[1]),
        category: String(params[2]),
        excerpt: String(params[3]),
        content: String(params[4]),
        published: Boolean(params[5]),
        featured: Boolean(params[6]),
        imageUrl: params[7] == null ? null : String(params[7]),
        imageFileId: params[8] == null ? null : String(params[8]),
        imageAlt: params[9] == null ? null : String(params[9]),
        authorName: params[10] == null ? null : String(params[10]),
        reviewerName: params[11] == null ? null : String(params[11]),
        sourceUrls: parsePgTextArray(params[12]),
        seoTitle: params[13] == null ? null : String(params[13]),
        seoDescription: params[14] == null ? null : String(params[14]),
        createdAt: now,
        updatedAt: now,
      };
      state.blogPosts.push(created);
      return [{ ...created }];
    }
    if (sql.startsWith('update blog_posts set')) {
      const id = Number(params[15]);
      const slug = String(params[0]);
      if (state.blogPosts.some((p) => p.id !== id && p.slug === slug)) {
        throw uniqueViolationError('duplicate key value violates unique constraint "blog_posts_slug_key"');
      }
      const post = state.blogPosts.find((p) => p.id === id);
      if (!post) return [];
      post.slug = slug;
      post.title = String(params[1]);
      post.category = String(params[2]);
      post.excerpt = String(params[3]);
      post.content = String(params[4]);
      post.published = Boolean(params[5]);
      post.featured = Boolean(params[6]);
      post.imageUrl = params[7] == null ? null : String(params[7]);
      post.imageFileId = params[8] == null ? null : String(params[8]);
      post.imageAlt = params[9] == null ? null : String(params[9]);
      post.authorName = params[10] == null ? null : String(params[10]);
      post.reviewerName = params[11] == null ? null : String(params[11]);
      post.sourceUrls = parsePgTextArray(params[12]);
      post.seoTitle = params[13] == null ? null : String(params[13]);
      post.seoDescription = params[14] == null ? null : String(params[14]);
      post.updatedAt = now;
      return [{ ...post }];
    }
    if (sql.startsWith('delete from blog_posts where id =')) {
      const id = Number(params[0]);
      const target = state.blogPosts.find((p) => p.id === id);
      state.blogPosts = state.blogPosts.filter((p) => p.id !== id);
      return target ? [{ imageFileId: target.imageFileId }] : [];
    }
  }

  // 12. client_cases, case_updates, client_documents
  if (sql.includes('from client_cases')) {
    const mapCase = (c: MockCaseRow) => {
      const u = state.users.find((user) => user.id === c.clientId);
      return { ...c, clientName: u?.name ?? 'موکل' };
    };
    if (sql.startsWith('select') && sql.includes('where c.id =') && sql.includes('and c.client_id =')) {
      const id = Number(params[0]);
      const clientId = String(params[1]);
      const item = state.clientCases.find((c) => c.id === id && c.clientId === clientId);
      return item ? [mapCase(item)] : [];
    }
    if (sql.startsWith('select') && sql.includes('where c.id =')) {
      const id = Number(params[0]);
      const item = state.clientCases.find((c) => c.id === id);
      return item ? [mapCase(item)] : [];
    }
    if (sql.startsWith('select') && sql.includes('where c.client_id =')) {
      const clientId = String(params[0]);
      return state.clientCases
        .filter((c) => c.clientId === clientId)
        .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
        .map(mapCase);
    }
    if (sql.startsWith('select')) {
      return [...state.clientCases]
        .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
        .map(mapCase);
    }
    if (sql.startsWith('delete from client_cases where id =')) {
      const id = Number(params[0]);
      state.clientCases = state.clientCases.filter((c) => c.id !== id);
      state.caseUpdates = state.caseUpdates.filter((u) => u.caseId !== id);
      state.clientDocuments = state.clientDocuments.filter((d) => d.caseId !== id);
      return [];
    }
  }
  if (sql.startsWith('insert into client_cases')) {
    const caseNumber = String(params[1]);
    if (state.clientCases.some((c) => c.caseNumber === caseNumber)) {
      throw uniqueViolationError('duplicate key value violates unique constraint "client_cases_case_number_key"');
    }
    const created: MockCaseRow = {
      id: ++state.sequences.clientCases,
      clientId: String(params[0]),
      caseNumber,
      title: String(params[2]),
      court: params[3] == null ? null : String(params[3]),
      status: String(params[4]) as CaseStatus,
      description: params[5] == null ? null : String(params[5]),
      nextAction: params[6] == null ? null : String(params[6]),
      nextActionAt: toDateOrNull(params[7]),
      createdAt: now,
      updatedAt: now,
    };
    state.clientCases.push(created);
    return [{ id: created.id }];
  }
  if (sql.startsWith('update client_cases set')) {
    const id = Number(params[8]);
    const caseNumber = String(params[1]);
    if (state.clientCases.some((c) => c.id !== id && c.caseNumber === caseNumber)) {
      throw uniqueViolationError('duplicate key value violates unique constraint "client_cases_case_number_key"');
    }
    const item = state.clientCases.find((c) => c.id === id);
    if (item) {
      item.clientId = String(params[0]);
      item.caseNumber = caseNumber;
      item.title = String(params[2]);
      item.court = params[3] == null ? null : String(params[3]);
      item.status = String(params[4]) as CaseStatus;
      item.description = params[5] == null ? null : String(params[5]);
      item.nextAction = params[6] == null ? null : String(params[6]);
      item.nextActionAt = toDateOrNull(params[7]);
      item.updatedAt = now;
    }
    return [];
  }

  if (sql.includes('from case_updates where case_id =')) {
    const caseId = Number(params[0]);
    return state.caseUpdates
      .filter((u) => u.caseId === caseId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((u) => ({ ...u }));
  }
  if (sql.startsWith('insert into case_updates')) {
    const caseId = Number(params[0]);
    state.caseUpdates.push({
      id: ++state.sequences.caseUpdates,
      caseId,
      title: String(params[1]),
      body: String(params[2]),
      createdAt: now,
    });
    const c = state.clientCases.find((item) => item.id === caseId);
    if (c) c.updatedAt = now;
    return [];
  }
  if (sql.startsWith('delete from case_updates where id =')) {
    const id = Number(params[0]);
    state.caseUpdates = state.caseUpdates.filter((u) => u.id !== id);
    return [];
  }

  if (sql.startsWith('select file_id from client_documents where case_id =')) {
    const caseId = Number(params[0]);
    return state.clientDocuments
      .filter((d) => d.caseId === caseId)
      .map((d) => ({ fileId: d.fileId }));
  }
  if (sql.startsWith('select file_id from client_documents where client_id =')) {
    const clientId = String(params[0]);
    return state.clientDocuments
      .filter((d) => d.clientId === clientId)
      .map((d) => ({ fileId: d.fileId }));
  }
  if (sql.includes('from client_documents where case_id =')) {
    const caseId = Number(params[0]);
    return state.clientDocuments
      .filter((d) => d.caseId === caseId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((d) => ({ ...d }));
  }
  if (sql.startsWith('insert into client_documents')) {
    state.clientDocuments.push({
      id: ++state.sequences.clientDocuments,
      caseId: Number(params[0]),
      clientId: String(params[1]),
      title: String(params[2]),
      fileId: params[3] == null ? null : String(params[3]),
      filePath: String(params[4]),
      fileName: String(params[5]),
      mimeType: params[6] == null ? null : String(params[6]),
      fileSize: params[7] == null ? null : Number(params[7]),
      createdAt: now,
    });
    return [];
  }
  if (sql.startsWith('delete from client_documents where id =')) {
    const id = Number(params[0]);
    const target = state.clientDocuments.find((d) => d.id === id);
    state.clientDocuments = state.clientDocuments.filter((d) => d.id !== id);
    return target ? [{ fileId: target.fileId }] : [];
  }

  // 13. consultation_requests
  if (sql.startsWith('insert into consultation_requests')) {
    const created: MockConsultationRow = {
      id: ++state.sequences.consultationRequests,
      name: String(params[0]),
      phone: String(params[1]),
      email: params[2] == null ? null : String(params[2]),
      practiceArea: params[3] == null ? null : String(params[3]),
      message: String(params[4]),
      status: 'new',
      priority: 'normal',
      adminNotes: null,
      createdAt: now,
      updatedAt: now,
    };
    state.consultationRequests.push(created);
    return [{ ...created }];
  }
  if (sql.includes('from consultation_requests')) {
    if (sql.startsWith('select')) {
      const priorityRank = (p: ConsultationPriority) =>
        p === 'urgent' ? 0 : p === 'high' ? 1 : 2;
      const statusRank = (s: ConsultationStatus) =>
        s === 'new' ? 0 : s === 'read' ? 1 : 2;
      return [...state.consultationRequests]
        .sort((a, b) => {
          const pr = priorityRank(a.priority) - priorityRank(b.priority);
          if (pr !== 0) return pr;
          const sr = statusRank(a.status) - statusRank(b.status);
          if (sr !== 0) return sr;
          return b.createdAt.getTime() - a.createdAt.getTime();
        })
        .map((c) => ({ ...c }));
    }
    if (sql.startsWith('delete from consultation_requests where id =')) {
      const id = Number(params[0]);
      state.consultationRequests = state.consultationRequests.filter((c) => c.id !== id);
      return [];
    }
  }
  if (sql.startsWith('update consultation_requests set status =') && sql.includes('priority =')) {
    const status = String(params[0]) as ConsultationStatus;
    const priority = String(params[1]) as ConsultationPriority;
    const adminNotes = params[2] == null ? null : String(params[2]);
    const id = Number(params[3]);
    const item = state.consultationRequests.find((c) => c.id === id);
    if (item) {
      item.status = status;
      item.priority = priority;
      item.adminNotes = adminNotes;
      item.updatedAt = now;
    }
    return [];
  }
  if (sql.startsWith('update consultation_requests set status =')) {
    const status = String(params[0]) as ConsultationStatus;
    const id = Number(params[1]);
    const item = state.consultationRequests.find((c) => c.id === id);
    if (item) {
      item.status = status;
      item.updatedAt = now;
    }
    return [];
  }

  // 14. support_threads, support_messages, support_attachments
  if (sql.startsWith('select sa.file_id from support_attachments sa')) {
    const clientId = String(params[0]);
    const threadIds = new Set(
      state.supportThreads.filter((t) => t.clientId === clientId).map((t) => t.id),
    );
    return state.supportAttachments
      .filter((a) => threadIds.has(a.threadId))
      .map((a) => ({ fileId: a.fileId }));
  }
  if (sql.includes('from support_threads t')) {
    const mapThread = (t: MockSupportThreadRow, includeLastMessage: boolean) => {
      const user = state.users.find((u) => u.id === t.clientId);
      const messages = includeLastMessage
        ? state.supportMessages
            .filter((m) => m.threadId === t.id)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        : [];
      return {
        ...t,
        clientName: user?.name ?? 'موکل',
        lastMessage: includeLastMessage ? (messages[0]?.body ?? null) : null,
      };
    };
    const statusRank = (s: SupportThreadStatus) =>
      s === 'open' ? 0 : s === 'answered' ? 1 : 2;

    if (sql.includes('where t.id =') && sql.includes('and t.client_id =')) {
      const id = Number(params[0]);
      const clientId = String(params[1]);
      const thread = state.supportThreads.find((t) => t.id === id && t.clientId === clientId);
      return thread ? [mapThread(thread, false)] : [];
    }
    if (sql.includes('where t.id =')) {
      const id = Number(params[0]);
      const thread = state.supportThreads.find((t) => t.id === id);
      return thread ? [mapThread(thread, false)] : [];
    }
    if (sql.includes('where t.client_id =')) {
      const clientId = String(params[0]);
      return state.supportThreads
        .filter((t) => t.clientId === clientId)
        .sort((a, b) => {
          const sr = statusRank(a.status) - statusRank(b.status);
          if (sr !== 0) return sr;
          return b.updatedAt.getTime() - a.updatedAt.getTime();
        })
        .map((t) => mapThread(t, true));
    }
    return [...state.supportThreads]
      .sort((a, b) => {
        const sr = statusRank(a.status) - statusRank(b.status);
        if (sr !== 0) return sr;
        return b.updatedAt.getTime() - a.updatedAt.getTime();
      })
      .map((t) => mapThread(t, true));
  }
  if (sql.startsWith('select client_id, status from support_threads where id =')) {
    const id = Number(params[0]);
    const thread = state.supportThreads.find((t) => t.id === id);
    return thread ? [{ clientId: thread.clientId, status: thread.status }] : [];
  }
  if (sql.startsWith('select m.id, m.thread_id, m.sender_id')) {
    const threadId = Number(params[0]);
    return state.supportMessages
      .filter((m) => m.threadId === threadId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((m) => {
        const sender = state.users.find((u) => u.id === m.senderId);
        return {
          id: m.id,
          threadId: m.threadId,
          senderId: m.senderId,
          senderName: sender?.name ?? 'کاربر',
          senderRole: sender?.role ?? 'CLIENT',
          body: m.body,
          createdAt: m.createdAt,
        };
      });
  }
  if (sql.includes('from support_attachments where thread_id =')) {
    const threadId = Number(params[0]);
    return state.supportAttachments
      .filter((a) => a.threadId === threadId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((a) => ({
        id: a.id,
        messageId: a.messageId,
        threadId: a.threadId,
        filePath: a.filePath,
        fileName: a.fileName,
        mimeType: a.mimeType,
        fileSize: a.fileSize,
        createdAt: a.createdAt,
      }));
  }
  if (sql.startsWith('insert into support_threads')) {
    const created: MockSupportThreadRow = {
      id: ++state.sequences.supportThreads,
      clientId: String(params[0]),
      subject: String(params[1]),
      practiceArea: params[2] == null ? null : String(params[2]),
      status: 'open',
      createdAt: now,
      updatedAt: now,
    };
    state.supportThreads.push(created);
    return [{ id: created.id }];
  }
  if (sql.startsWith('insert into support_messages')) {
    const created: MockSupportMessageRow = {
      id: ++state.sequences.supportMessages,
      threadId: Number(params[0]),
      senderId: String(params[1]),
      body: String(params[2]),
      createdAt: now,
    };
    state.supportMessages.push(created);
    return [{ id: created.id }];
  }
  if (sql.startsWith('insert into support_attachments')) {
    state.supportAttachments.push({
      id: ++state.sequences.supportAttachments,
      messageId: Number(params[0]),
      threadId: Number(params[1]),
      uploadedBy: String(params[2]),
      fileId: String(params[3]),
      filePath: String(params[4]),
      fileName: String(params[5]),
      mimeType: params[6] == null ? null : String(params[6]),
      fileSize: params[7] == null ? null : Number(params[7]),
      createdAt: now,
    });
    return [];
  }
  if (sql.startsWith('update support_threads set status =')) {
    const status = String(params[0]) as SupportThreadStatus;
    const id = Number(params[1]);
    const thread = state.supportThreads.find((t) => t.id === id);
    if (thread) {
      thread.status = status;
      thread.updatedAt = now;
    }
    return [];
  }

  // 15. appointments
  if (sql.startsWith('select requested_at from appointments')) {
    const safeDays = Number(params[0] ?? 30);
    const maxAt = now.getTime() + safeDays * 86400 * 1000;
    return state.appointments
      .filter(
        (a) =>
          (a.status === 'pending' || a.status === 'confirmed') &&
          a.requestedAt.getTime() >= now.getTime() &&
          a.requestedAt.getTime() <= maxAt,
      )
      .sort((a, b) => a.requestedAt.getTime() - b.requestedAt.getTime())
      .map((a) => ({ requestedAt: a.requestedAt }));
  }
  if (sql.includes('from appointments a left join users u on u.id = a.client_id')) {
    const mapApp = (a: MockAppointmentRow) => {
      const client = state.users.find((u) => u.id === a.clientId);
      return {
        ...a,
        clientName: client?.name ?? 'موکل',
        clientPhone: client?.phone ?? null,
        clientEmail: client?.email ?? null,
      };
    };
    if (sql.includes('where a.client_id =')) {
      const clientId = String(params[0]);
      const isUpcoming = (a: MockAppointmentRow) =>
        (a.status === 'pending' || a.status === 'confirmed') &&
        a.requestedAt.getTime() >= now.getTime();
      return state.appointments
        .filter((a) => a.clientId === clientId)
        .sort((a, b) => {
          const ua = isUpcoming(a) ? 0 : 1;
          const ub = isUpcoming(b) ? 0 : 1;
          if (ua !== ub) return ua - ub;
          if (ua === 0) return a.requestedAt.getTime() - b.requestedAt.getTime();
          return b.createdAt.getTime() - a.createdAt.getTime();
        })
        .map(mapApp);
    }
    const staffRank = (a: MockAppointmentRow) => {
      if (a.status === 'pending') return 0;
      if (a.status === 'confirmed' && a.requestedAt.getTime() >= now.getTime()) return 1;
      if (a.status === 'confirmed') return 2;
      if (a.status === 'completed') return 3;
      return 4;
    };
    return [...state.appointments]
      .sort((a, b) => {
        const ra = staffRank(a);
        const rb = staffRank(b);
        if (ra !== rb) return ra - rb;
        if (ra === 0) return b.createdAt.getTime() - a.createdAt.getTime();
        if (ra === 1) return a.requestedAt.getTime() - b.requestedAt.getTime();
        return b.updatedAt.getTime() - a.updatedAt.getTime();
      })
      .map(mapApp);
  }
  if (sql.startsWith('select count(*)::int as count from appointments where client_id =')) {
    const clientId = String(params[0]);
    const count = state.appointments.filter(
      (a) => a.clientId === clientId && (a.status === 'pending' || a.status === 'confirmed'),
    ).length;
    return [{ count }];
  }
  if (sql.startsWith('select id from appointments where requested_at =')) {
    const reqTime = (toDateOrNull(params[0]) ?? new Date(0)).getTime();
    const conflict = state.appointments.find(
      (a) =>
        a.requestedAt.getTime() === reqTime &&
        (a.status === 'pending' || a.status === 'confirmed'),
    );
    return conflict ? [{ id: conflict.id }] : [];
  }
  if (sql.startsWith('insert into appointments')) {
    const created: MockAppointmentRow = {
      id: ++state.sequences.appointments,
      clientId: String(params[0]),
      subject: String(params[1]),
      requestedAt: toDateOrNull(params[2]) ?? now,
      status: 'pending',
      notes: null,
      createdAt: now,
      updatedAt: now,
    };
    state.appointments.push(created);
    return [{ id: created.id }];
  }
  if (sql.startsWith('update appointments as current')) {
    const status = String(params[0]) as AppointmentStatus;
    const notes = params[1] == null ? null : String(params[1]);
    const requestedAt = toDateOrNull(params[2]) ?? now;
    const id = Number(params[3]);
    const target = state.appointments.find((a) => a.id === id);
    if (!target) return [];
    const activeStatus = status === 'pending' || status === 'confirmed';
    if (activeStatus) {
      const hasConflict = state.appointments.some(
        (other) =>
          other.id !== id &&
          (other.status === 'pending' || other.status === 'confirmed') &&
          other.requestedAt.getTime() === requestedAt.getTime(),
      );
      if (hasConflict) return [];
    }
    target.status = status;
    target.notes = notes;
    target.requestedAt = requestedAt;
    target.updatedAt = now;
    return [{ id: target.id }];
  }
  if (sql.startsWith('delete from appointments where id =')) {
    const id = Number(params[0]);
    state.appointments = state.appointments.filter((a) => a.id !== id);
    return [];
  }
  if (sql.startsWith("update appointments set status = 'cancelled'")) {
    const id = Number(params[0]);
    const clientId = String(params[1]);
    const target = state.appointments.find(
      (a) =>
        a.id === id &&
        a.clientId === clientId &&
        (a.status === 'pending' || a.status === 'confirmed'),
    );
    if (!target) return [];
    target.status = 'cancelled';
    target.updatedAt = now;
    return [{ id: target.id }];
  }

  // 16. audit_logs
  if (sql.includes('from audit_logs a left join users u on u.id = a.actor_id')) {
    const limit = Number(params[0] ?? 100);
    return [...state.auditLogs]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)
      .map((log) => {
        const actor = log.actorId ? state.users.find((u) => u.id === log.actorId) : undefined;
        return {
          id: log.id,
          actorName: actor?.name ?? null,
          actorEmail: actor?.email ?? null,
          action: log.action,
          entityType: log.entityType,
          entityId: log.entityId,
          metadata: log.metadata,
          createdAt: log.createdAt,
        };
      });
  }
  if (sql.startsWith('insert into audit_logs')) {
    state.auditLogs.push({
      id: ++state.sequences.auditLogs,
      actorId: params[0] == null ? null : String(params[0]),
      action: String(params[1]),
      entityType: String(params[2]),
      entityId: params[3] == null ? null : String(params[3]),
      metadata: params.length >= 5 ? parseJsonValue(params[4]) : {},
      createdAt: now,
    });
    return [];
  }

  throw new Error(`Mock DB: unhandled SQL query: ${sql}`);
}

export function createMockSql() {
  const sqlFn = function (
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<unknown[]> {
    const rawSql = strings.join(' ? ');
    return executeMockQuery(rawSql, values);
  };

  sqlFn.unsafe = function (query: string, params: unknown[] = []): Promise<unknown[]> {
    return executeMockQuery(query, params);
  };

  sqlFn.begin = async function <T>(
    callback: (tx: typeof sqlFn) => Promise<T>,
  ): Promise<T> {
    return callback(sqlFn);
  };

  return sqlFn;
}
